"use client";
import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Project } from './project-card';

interface ProjectSphereProps {
  projects: Project[];
  onActiveProjectChange: (project: Project | null) => void;
}

const ProjectSphere: React.FC<ProjectSphereProps> = ({ projects, onActiveProjectChange }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const isAutoRotating = useRef(true);
  const rotationSpeed = useRef(0.0005);
  const particleSystemRef = useRef<THREE.Points>();
  const [themeColors, setThemeColors] = useState({ primary: '', accent: '' });

  useEffect(() => {
    const updateThemeColors = () => {
      const primary = getComputedStyle(document.documentElement).getPropertyValue('--primary');
      const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent');
      setThemeColors({ primary, accent });
    };

    updateThemeColors();

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
          updateThemeColors();
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mountRef.current || !themeColors.primary) return;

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
        
        color.setHSL(Math.random(), 0.7, 0.7);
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
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
    });

    const particleSystem = new THREE.Points(particles, particleMaterial);
    scene.add(particleSystem);
    particleSystemRef.current = particleSystem;

    const projectGroup = new THREE.Group();
    scene.add(projectGroup);

    const geometry = new THREE.SphereGeometry(0.05, 16, 16);
    
    const primaryThreeColor = new THREE.Color(`hsl(${themeColors.primary})`);
    const material = new THREE.MeshBasicMaterial({ color: primaryThreeColor });

    projects.forEach((project, i) => {
      const phi = Math.acos(-1 + (2 * i) / projects.length);
      const theta = Math.sqrt(projects.length * Math.PI) * phi;
      
      const x = 1.5 * Math.cos(theta) * Math.sin(phi);
      const y = 1.5 * Math.sin(theta) * Math.sin(phi);
      const z = 1.5 * Math.cos(phi);

      const sphereMaterial = material.clone() as THREE.MeshBasicMaterial;
      const sphere = new THREE.Mesh(geometry, sphereMaterial);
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
        isAutoRotating.current = false;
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

      if (isMouseDown) {
          const deltaX = currentMouseX - lastMousePosition.x;
          const deltaY = currentMouseY - lastMousePosition.y;

          const rotationY = deltaX * 0.005;
          const rotationX = deltaY * 0.005;
          
          projectGroup.rotation.y += rotationY;
          projectGroup.rotation.x += rotationX;
          particleSystem.rotation.y += rotationY;
          particleSystem.rotation.x += rotationX;
          
          lastMousePosition = { x: currentMouseX, y: currentMouseY };
      }
    };

    const onClick = () => {
        if(intersected && intersected.userData.project.liveLink && !isMouseDown) {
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

        if (isAutoRotating.current && !isMouseDown) {
            projectGroup.rotation.y += rotationSpeed.current;
            particleSystem.rotation.y += rotationSpeed.current;
        }

        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(projectGroup.children);
        
        const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary');
        const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent');
        
        const primaryThreeColor = new THREE.Color(`hsl(${primaryColor})`);
        const accentThreeColor = new THREE.Color(`hsl(${accentColor})`);

        projectGroup.children.forEach(child => {
            if (intersected !== child) {
              ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(primaryThreeColor);
            }
        });

        if (intersects.length > 0) {
            if (intersected !== intersects[0].object) {
                if (intersected) {
                    ((intersected as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(primaryThreeColor);
                }
                intersected = intersects[0].object;
                ((intersected as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(accentThreeColor);
                onActiveProjectChange(intersected.userData.project);
            }
        } else {
            if (intersected) {
                ((intersected as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(primaryThreeColor);
            }
            intersected = null;
            onActiveProjectChange(null);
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
  }, [projects, onActiveProjectChange, themeColors]);

  return (
    <div ref={mountRef} className="w-full h-full relative cursor-grab active:cursor-grabbing" />
  );
};

export default ProjectSphere;

    