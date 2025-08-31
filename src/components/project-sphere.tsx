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
    
    // Particle system for the background sphere
    const particleCount = 5000;
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const color = new THREE.Color();

    for (let i = 0; i < particleCount; i++) {
        const phi = Math.acos(-1 + (2 * i) / particleCount);
        const theta = Math.sqrt(particleCount * Math.PI) * phi;
        
        const x = 1.5 * Math.cos(theta) * Math.sin(phi);
        const y = 1.5 * Math.sin(theta) * Math.sin(phi);
        const z = 1.5 * Math.cos(phi);

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        
        color.setHSL(0.7 + Math.random() * 0.1, 0.7, 0.5 + Math.random() * 0.2);
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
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


    // Project dots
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
    const mouse = new THREE.Vector2(-100, -100); // Initialize off-screen
    let intersected: THREE.Object3D | null = null;
    
    const onMouseMove = (event: MouseEvent) => {
      if (!currentMount) return;
      const rect = currentMount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      setTooltipPosition({ x: event.clientX, y: event.clientY });
    };

    const onClick = () => {
        if(intersected && intersected.userData.project.liveLink) {
            window.open(intersected.userData.project.liveLink, '_blank');
        }
    }
    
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
        
        // Rotate based on mouse position
        const targetRotationY = mouse.x * 0.5;
        const targetRotationX = mouse.y * 0.5;

        particleSystem.rotation.y += (targetRotationY - particleSystem.rotation.y) * 0.05;
        particleSystem.rotation.x += (targetRotationX - particleSystem.rotation.x) * 0.05;
        projectGroup.rotation.y += (targetRotationY - projectGroup.rotation.y) * 0.05;
        projectGroup.rotation.x += (targetRotationX - projectGroup.rotation.x) * 0.05;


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
        currentMount.removeEventListener('mousemove', onMouseMove);
        currentMount.removeEventListener('click', onClick);
        if (renderer.domElement.parentNode === currentMount) {
          currentMount.removeChild(renderer.domElement);
        }
      }
    };
  }, [projects]);

  return (
    <div ref={mountRef} className="w-full h-full relative">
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
