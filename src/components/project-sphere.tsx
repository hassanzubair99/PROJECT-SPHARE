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
  const projectGroupRef = useRef<THREE.Group>();
  const particleSystemRef = useRef<THREE.Points>();
  const [themeColors, setThemeColors] = useState({ primary: '', accent: '' });
  const primaryColorRef = useRef<THREE.Color>();
  const accentColorRef = useRef<THREE.Color>();

  useEffect(() => {
    const updateThemeColors = () => {
      if (typeof window === 'undefined') return;
      const style = getComputedStyle(document.documentElement);
      const primary = style.getPropertyValue('--primary').trim();
      const accent = style.getPropertyValue('--accent').trim();
      setThemeColors({ primary, accent });
    };

    updateThemeColors();

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'attributes' && (mutation.attributeName === 'style' || mutation.attributeName === 'class')) {
          updateThemeColors();
          return;
        }
      }
    });

    observer.observe(document.documentElement, { attributes: true });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (themeColors.primary) {
      primaryColorRef.current = new THREE.Color(`hsl(${themeColors.primary})`);
    }
    if (themeColors.accent) {
      accentColorRef.current = new THREE.Color(`hsl(${themeColors.accent})`);
    }

    if(projectGroupRef.current) {
        projectGroupRef.current.children.forEach(child => {
            if (primaryColorRef.current) {
                ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(primaryColorRef.current);
            }
        });
    }
  }, [themeColors]);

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
    projectGroupRef.current = projectGroup;

    const geometry = new THREE.SphereGeometry(0.05, 16, 16);
    
    if (themeColors.primary) {
        primaryColorRef.current = new THREE.Color(`hsl(${themeColors.primary})`);
    }

    projects.forEach((project, i) => {
      const phi = Math.acos(-1 + (2 * i) / projects.length);
      const theta = Math.sqrt(projects.length * Math.PI) * phi;
      
      const x = 1.5 * Math.cos(theta) * Math.sin(phi);
      const y = 1.5 * Math.sin(theta) * Math.sin(phi);
      const z = 1.5 * Math.cos(phi);

      const sphereMaterial = new THREE.MeshBasicMaterial({ color: primaryColorRef.current || 0x00ff00 });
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
    let hasDragged = false;
    
    const onMouseDown = (event: MouseEvent) => {
        isMouseDown = true;
        isAutoRotating.current = false;
        hasDragged = false;
        lastMousePosition = { x: event.clientX, y: event.clientY };
    }

    const onMouseUp = () => {
        if (isMouseDown && !hasDragged) {
            onClick();
        }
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

          if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
            hasDragged = true;
          }

          if (projectGroupRef.current && particleSystemRef.current) {
            const rotationY = deltaX * 0.005;
            const rotationX = deltaY * 0.005;
            
            projectGroupRef.current.rotation.y += rotationY;
            projectGroupRef.current.rotation.x += rotationX;
            particleSystemRef.current.rotation.y += rotationY;
            particleSystemRef.current.rotation.x += rotationX;
          }
          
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
            if(projectGroupRef.current && particleSystemRef.current){
                projectGroupRef.current.rotation.y += rotationSpeed.current;
                particleSystemRef.current.rotation.y += rotationSpeed.current;
            }
        }

        raycaster.setFromCamera(mouse, camera);
        if (projectGroup.children.length > 0) {
            const intersects = raycaster.intersectObjects(projectGroup.children);
            
            projectGroup.children.forEach(child => {
                if (intersected !== child && primaryColorRef.current) {
                  ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(primaryColorRef.current);
                }
            });

            if (intersects.length > 0) {
                if (intersected !== intersects[0].object) {
                    if (intersected && primaryColorRef.current) {
                        ((intersected as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(primaryColorRef.current);
                    }
                    intersected = intersects[0].object;
                    if (accentColorRef.current) {
                        ((intersected as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(accentColorRef.current);
                    }
                    onActiveProjectChange(intersected.userData.project);
                }
            } else {
                if (intersected) {
                    if (primaryColorRef.current) {
                        ((intersected as THREE.Mesh).material as THREE.MeshBasicMaterial).color.set(primaryColorRef.current);
                    }
                    intersected = null;
                    onActiveProjectChange(null);
                }
            }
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
        if (renderer.domElement.parentNode === currentMount) {
          currentMount.removeChild(renderer.domElement);
        }
      }
    };
  }, [projects, onActiveProjectChange]);

  return (
    <div ref={mountRef} className="w-full h-full relative cursor-grab active:cursor-grabbing" />
  );
};

export default ProjectSphere;
