"use client";
import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Project } from './project-card';

interface ProjectSphereProps {
  projects: Project[];
}

const ProjectSphere: React.FC<ProjectSphereProps> = ({ projects }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!mountRef.current) return;

    const currentMount = mountRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
    camera.position.z = 2.5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    currentMount.appendChild(renderer.domElement);
    
    const particleCount = 5000;
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const color = new THREE.Color();

    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const radius = 1.5;
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.sin(phi) * Math.sin(theta);
        const z = radius * Math.cos(phi);
        
        positions[i3] = x;
        positions[i3 + 1] = y;
        positions[i3 + 2] = z;
        
        color.setHSL(0.7 + Math.random() * 0.1, 0.7, 0.5 + Math.random() * 0.2);
        colors[i3] = color.r;
        colors[i3 + 1] = color.g;
        colors[i3 + 2] = color.b;
    }

    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particles.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
        size: 0.015,
        vertexColors: true,
        transparent: true,
        opacity: 0.8
    });

    const particleSystem = new THREE.Points(particles, particleMaterial);
    scene.add(particleSystem);

    const projectGroup = new THREE.Group();
    scene.add(projectGroup);

    const geometry = new THREE.SphereGeometry(0.05, 16, 16);
    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });

    projects.forEach((project, i) => {
      const phi = Math.acos(-1 + (2 * i) / projects.length);
      const theta = Math.sqrt(projects.length * Math.PI) * phi;
      
      const x = 1.5 * Math.cos(theta) * Math.sin(phi);
      const y = 1.5 * Math.sin(theta) * Math.sin(phi);
      const z = 1.5 * Math.cos(phi);

      const sphere = new THREE.Mesh(geometry, material.clone());
      sphere.position.set(x, y, z);
      sphere.userData = { project };
      projectGroup.add(sphere);
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2(-100, -100);
    let intersected: THREE.Object3D | null = null;
    let isMouseDown = false;
    let lastMousePosition = { x: 0, y: 0 };
    
    const onMouseDown = (event: MouseEvent) => {
        isMouseDown = true;
        lastMousePosition = { x: event.clientX, y: event.clientY };
    }

    const onMouseUp = () => {
        isMouseDown = false;
    }
    
    const onMouseMove = (event: MouseEvent) => {
      if (!currentMount) return;
      const rect = currentMount.getBoundingClientRect();
      const currentMouseX = event.clientX;
      const currentMouseY = event.clientY;

      mouse.x = ((currentMouseX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((currentMouseY - rect.top) / rect.height) * 2 + 1;
      setTooltipPosition({ x: currentMouseX, y: currentMouseY });

      if (isMouseDown) {
          const deltaX = currentMouseX - lastMousePosition.x;
          const deltaY = currentMouseY - lastMousePosition.y;

          projectGroup.rotation.y += deltaX * 0.005;
          projectGroup.rotation.x += deltaY * 0.005;
          particleSystem.rotation.y += deltaX * 0.005;
          particleSystem.rotation.x += deltaY * 0.005;

          lastMousePosition = { x: currentMouseX, y: currentMouseY };
      }
    };

    const onClick = () => {
        if(intersected && intersected.userData.project.liveLink) {
            window.open(intersected.userData.project.liveLink, '_blank');
        }
    }
    
    currentMount.addEventListener('mousedown', onMouseDown);
    currentMount.addEventListener('mouseup', onMouseUp);
    currentMount.addEventListener('mouseleave', onMouseUp);
    currentMount.addEventListener('mousemove', onMouseMove);
    currentMount.addEventListener('click', onClick);

    const onWindowResize = () => {
      if(currentMount) {
        camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
      }
    };
    window.addEventListener('resize', onWindowResize);
    
    let animationFrameId: number;
    const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        
        if (!isMouseDown) {
          const targetRotationY = mouse.x * 0.2;
          const targetRotationX = mouse.y * 0.2;

          particleSystem.rotation.y += (targetRotationY - particleSystem.rotation.y) * 0.02;
          particleSystem.rotation.x += (targetRotationX - particleSystem.rotation.x) * 0.02;
          projectGroup.rotation.y += (targetRotationY - projectGroup.rotation.y) * 0.02;
          projectGroup.rotation.x += (targetRotationX - projectGroup.rotation.x) * 0.02;
        }


        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(projectGroup.children);

        if (intersects.length > 0) {
            if (intersected !== intersects[0].object) {
                if (intersected) {
                    (intersected as THREE.Mesh).material.color.setHex(0xffffff);
                }
                intersected = intersects[0].object;
                (intersected as THREE.Mesh).material.color.setHex(0x00ff00);
                setActiveProject(intersected.userData.project);
            }
        } else {
            if (intersected) {
                (intersected as THREE.Mesh).material.color.setHex(0xffffff);
            }
            intersected = null;
            setActiveProject(null);
        }

        renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', onWindowResize);
      if(currentMount) {
        currentMount.removeEventListener('mousedown', onMouseDown);
        currentMount.removeEventListener('mouseup', onMouseUp);
        currentMount.removeEventListener('mouseleave', onMouseUp);
        currentMount.removeEventListener('mousemove', onMouseMove);
        currentMount.removeEventListener('click', onClick);
        if (renderer.domElement.parentNode === currentMount) {
          currentMount.removeChild(renderer.domElement);
        }
      }
    };
  }, [projects]);

  return (
    <div ref={mountRef} className="w-full h-full relative cursor-grab active:cursor-grabbing">
      {activeProject && (
        <div 
          className="absolute p-2 bg-popover text-popover-foreground rounded-md shadow-lg pointer-events-none"
          style={{ 
            left: tooltipPosition.x, 
            top: tooltipPosition.y,
            transform: 'translate(10px, -50%)' 
          }}
        >
          {activeProject.title}
        </div>
      )}
    </div>
  );
};

export default ProjectSphere;
