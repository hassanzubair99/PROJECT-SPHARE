"use client";
import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Project } from './project-card';

interface ProjectSphereProps {
  projects: Project[];
}

const ProjectSphere: React.FC<ProjectSphereProps> = ({ projects }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current || !projects.length) return;

    const currentMount = mountRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
    camera.position.z = 800;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    currentMount.appendChild(renderer.domElement);

    const objects: THREE.Object3D[] = [];
    const targets = { sphere: [] as THREE.Object3D[] };

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin('anonymous');

    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 });
    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = new Float32Array(projects.length * projects.length * 3);
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    projects.forEach((project) => {
      const texture = textureLoader.load(project.image.src, undefined, undefined, (err) => {
        console.error('An error happened.', err)
      });
      texture.colorSpace = THREE.SRGBColorSpace;
      const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      const geometry = new THREE.PlaneGeometry(200, 150);
      const object = new THREE.Mesh(geometry, material);
      object.userData = { url: project.liveLink };
      scene.add(object);
      objects.push(object);
    });

    const vector = new THREE.Vector3();
    for (let i = 0, l = objects.length; i < l; i++) {
        const phi = Math.acos(-1 + (2 * i) / l);
        const theta = Math.sqrt(l * Math.PI) * phi;
        const object = new THREE.Object3D();
        object.position.setFromSphericalCoords(400, phi, theta);
        vector.copy(object.position).multiplyScalar(2);
        object.lookAt(vector);
        targets.sphere.push(object);
    }
    
    function transform(targets: THREE.Object3D[], duration: number) {
        for (let i = 0; i < objects.length; i++) {
            const object = objects[i];
            const target = targets[i];
            
            // Simple animation
            const animateToTarget = (obj: THREE.Object3D, targ: THREE.Object3D, time: number) => {
                const startPos = obj.position.clone();
                const startRot = obj.rotation.clone();
                let startTime = Date.now();

                const animateFrame = () => {
                    if (!mountRef.current) return;
                    let now = Date.now();
                    let t = Math.min(1, (now-startTime)/time);

                    obj.position.lerpVectors(startPos, targ.position, t);
                    obj.rotation.x = startRot.x + (targ.rotation.x - startRot.x) * t;
                    obj.rotation.y = startRot.y + (targ.rotation.y - startRot.y) * t;
                    obj.rotation.z = startRot.z + (targ.rotation.z - startRot.z) * t;
                    
                    if (t < 1) requestAnimationFrame(animateFrame);
                };
                animateFrame();
            };
            animateToTarget(object, target, duration);
        }
    }

    transform(targets.sphere, 2000);

    const onWindowResize = () => {
      if(currentMount) {
        camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
      }
    };
    window.addEventListener('resize', onWindowResize);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onClick = (event: MouseEvent) => {
      if (!currentMount) return;
      event.preventDefault();
      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(objects);
      if (intersects.length > 0) {
        window.open(intersects[0].object.userData.url, '_blank');
      }
    }
    currentMount.addEventListener('click', onClick);


    let mouseX = 0, mouseY = 0;
    const onMouseMove = (event: MouseEvent) => {
        if (!currentMount) return;
        const rect = currentMount.getBoundingClientRect();
        mouseX = (event.clientX - rect.left - rect.width / 2) * 0.5;
        mouseY = (event.clientY - rect.top - rect.height / 2) * 0.5;
    }
    currentMount.addEventListener('mousemove', onMouseMove);
    
    let animationFrameId: number;
    const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        camera.position.x += (mouseX - camera.position.x) * 0.05;
        camera.position.y += (-mouseY - camera.position.y) * 0.05;
        camera.lookAt(scene.position);
        scene.rotation.y += 0.0005;

        let posIndex = 0;
        for (let i = 0; i < objects.length; i++) {
          for (let j = i + 1; j < objects.length; j++) {
            const pos1 = objects[i].position;
            const pos2 = objects[j].position;
            if (pos1.distanceTo(pos2) < 500) {
              linePositions[posIndex++] = pos1.x;
              linePositions[posIndex++] = pos1.y;
              linePositions[posIndex++] = pos1.z;
              linePositions[posIndex++] = pos2.x;
              linePositions[posIndex++] = pos2.y;
              linePositions[posIndex++] = pos2.z;
            }
          }
        }
        lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
        lineGeometry.setDrawRange(0, posIndex / 3);
        lineGeometry.attributes.position.needsUpdate = true;

        renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', onWindowResize);
      if(currentMount) {
        currentMount.removeEventListener('click', onClick);
        currentMount.removeEventListener('mousemove', onMouseMove);
        if (renderer.domElement.parentNode === currentMount) {
          currentMount.removeChild(renderer.domElement);
        }
      }
    };
  }, [projects]);

  return <div ref={mountRef} style={{ width: '100%', height: '100%', cursor: 'pointer' }} />;
};

export default ProjectSphere;
