"use client";
import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Project } from './project-card';

interface ProjectSphereProps {
  projects: Project[];
}

const ProjectSphere: React.FC<ProjectSphereProps> = ({ projects }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const objects = useRef<THREE.Object3D[]>([]);
  const targets = { sphere: [] as THREE.Object3D[] };

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, mountRef.current.clientWidth / mountRef.current.clientHeight, 0.1, 1000);
    camera.position.z = 800;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    mountRef.current.appendChild(renderer.domElement);
    
    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin('anonymous');

    projects.forEach((project, i) => {
        const element = document.createElement('div');
        element.style.width = '200px';
        element.style.height = '200px';
        element.style.background = 'rgba(0,0,0,0.7)';
        element.style.border = '1px solid rgba(127,255,255,0.25)';
        element.style.borderRadius = '50%';
        element.style.overflow = 'hidden';
        element.style.cursor = 'pointer';

        const img = document.createElement('img');
        img.src = project.image.src;
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.style.borderRadius = '50%';
        element.appendChild(img);
        
        const title = document.createElement('div');
        title.style.position = 'absolute';
        title.style.bottom = '20px';
        title.style.width = '100%';
        title.style.textAlign = 'center';
        title.style.color = '#fff';
        title.style.fontSize = '16px';
        title.textContent = project.title;
        element.appendChild(title);
        
        const texture = new THREE.CanvasTexture(element);
        
        const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
        const geometry = new THREE.CircleGeometry(100, 64);
        const object = new THREE.Mesh(geometry, material);

        object.userData = { url: project.liveLink };
        
        scene.add(object);
        objects.current.push(object);
    });

    // Sphere
    const vector = new THREE.Vector3();
    for (let i = 0, l = objects.current.length; i < l; i++) {
        const phi = Math.acos(-1 + (2 * i) / l);
        const theta = Math.sqrt(l * Math.PI) * phi;
        const object = new THREE.Object3D();
        object.position.setFromSphericalCoords(600, phi, theta);
        vector.copy(object.position).multiplyScalar(2);
        object.lookAt(vector);
        targets.sphere.push(object);
    }
    
    transform(targets.sphere, 2000);

    const onWindowResize = () => {
      if(mountRef.current) {
        camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
      }
    };
    window.addEventListener('resize', onWindowResize);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onClick = (event: MouseEvent) => {
      if (!mountRef.current) return;
      event.preventDefault();
      const rect = mountRef.current.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(objects.current);
      if (intersects.length > 0) {
        window.open(intersects[0].object.userData.url, '_blank');
      }
    }
    mountRef.current.addEventListener('click', onClick);


    let mouseX = 0, mouseY = 0;
    const onMouseMove = (event: MouseEvent) => {
        if (!mountRef.current) return;
        const rect = mountRef.current.getBoundingClientRect();
        mouseX = (event.clientX - rect.left - rect.width / 2) * 0.5;
        mouseY = (event.clientY - rect.top - rect.height / 2) * 0.5;
    }
    mountRef.current.addEventListener('mousemove', onMouseMove);
    
    function transform(targets: THREE.Object3D[], duration: number) {
        for (let i = 0; i < objects.current.length; i++) {
            const object = objects.current[i];
            const target = targets[i];
            
            // Simple animation
            const animateToTarget = (obj: any, targ: any, time: number) => {
                const startPos = {...obj.position};
                const startRot = {...obj.rotation};
                let startTime = Date.now();

                const animate = () => {
                    let now = Date.now();
                    let t = Math.min(1, (now-startTime)/time);
                    obj.position.x = startPos.x + (targ.position.x - startPos.x) * t;
                    obj.position.y = startPos.y + (targ.position.y - startPos.y) * t;
                    obj.position.z = startPos.z + (targ.position.z - startPos.z) * t;

                    obj.rotation.x = startRot.x + (targ.rotation.x - startRot.x) * t;
                    obj.rotation.y = startRot.y + (targ.rotation.y - startRot.y) * t;
                    obj.rotation.z = startRot.z + (targ.rotation.z - startRot.z) * t;
                    
                    if (t < 1) requestAnimationFrame(animate);
                };
                animate();
            };
            animateToTarget(object, target, duration);
        }
    }

    const animate = () => {
        requestAnimationFrame(animate);
        camera.position.x += (mouseX - camera.position.x) * 0.05;
        camera.position.y += (-mouseY - camera.position.y) * 0.05;
        camera.lookAt(scene.position);
        scene.rotation.y += 0.001;
        renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener('resize', onWindowResize);
      if(mountRef.current) {
        mountRef.current.removeEventListener('click', onClick);
        mountRef.current.removeEventListener('mousemove', onMouseMove);
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, [projects]);

  return <div ref={mountRef} style={{ width: '100%', height: '100%', cursor: 'pointer' }} />;
};

export default ProjectSphere;