"use client";

import React, { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { Play, Pause, RotateCcw, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

const SphereWeaver: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(0.2);
  const [direction, setDirection] = useState<"cw" | "ccw">("cw");

  // Refs to hold state for the animation loop
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const directionRef = useRef(direction);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    if (!mountRef.current) return;

    const currentMount = mountRef.current;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    currentMount.appendChild(renderer.domElement);

    // Particle Sphere
    const particleCount = 5000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color("#A020F0"); // Violet
    const color2 = new THREE.Color("#ADD8E6"); // Light Blue
    
    // Use Fibonacci sphere for even distribution
    const phi = Math.PI * (3. - Math.sqrt(5.)); // Golden angle in radians

    for (let i = 0; i < particleCount; i++) {
        const y = 1 - (i / (particleCount - 1)) * 2;  // y goes from 1 to -1
        const radius = Math.sqrt(1 - y * y); // radius at y

        const theta = phi * i; // golden angle increment

        const i3 = i * 3;
        const sphereRadius = 5;
        positions[i3] = Math.cos(theta) * radius * sphereRadius;
        positions[i3 + 1] = y * sphereRadius;
        positions[i3 + 2] = Math.sin(theta) * radius * sphereRadius;

        const mixedColor = color1.clone().lerp(color2, Math.random());
        colors[i3] = mixedColor.r;
        colors[i3 + 1] = mixedColor.g;
        colors[i3 + 2] = mixedColor.b;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.07,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });

    const particleSystem = new THREE.Points(geometry, particleMaterial);
    scene.add(particleSystem);
    
    // Mouse interaction
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    const onMouseDown = (event: MouseEvent) => {
        isDragging = true;
        previousMousePosition = { x: event.clientX, y: event.clientY };
    };
    const onMouseMove = (event: MouseEvent) => {
        if (!isDragging) return;
        const deltaMove = {
            x: event.clientX - previousMousePosition.x,
            y: event.clientY - previousMousePosition.y,
        };
        particleSystem.rotation.y += (deltaMove.x * 0.005);
        particleSystem.rotation.x += (deltaMove.y * 0.005);
        previousMousePosition = { x: event.clientX, y: event.clientY };
    };
    const onMouseUp = () => {
        isDragging = false;
    };
    currentMount.addEventListener('mousedown', onMouseDown);
    currentMount.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Animation loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (isPlayingRef.current && !isDragging) {
        particleSystem.rotation.y += (directionRef.current === "cw" ? 1 : -1) * speedRef.current * 0.01;
      }
      
      renderer.render(scene, camera);
    };
    animate();

    // Responsive scaling
    const handleResize = () => {
      if (!currentMount) return;
      camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      currentMount.removeEventListener('mousedown', onMouseDown);
      currentMount.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (renderer.domElement.parentElement === currentMount) {
        currentMount.removeChild(renderer.domElement);
      }
      geometry.dispose();
      particleMaterial.dispose();
      renderer.dispose();
    };
  }, []); // Run only once on mount

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div ref={mountRef} className="w-full h-[50vh] md:h-[60vh] max-w-4xl cursor-grab active:cursor-grabbing" />
      <Card className="w-full max-w-md bg-card/50 backdrop-blur-sm border-border">
        <CardContent className="p-4 md:p-6 flex flex-col md:flex-row items-center gap-4 justify-between">
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => setIsPlaying(!isPlaying)} aria-label={isPlaying ? "Pause rotation" : "Play rotation"}>
                    {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setDirection("ccw")} aria-label="Rotate Counter-Clockwise" data-active={direction === 'ccw'}>
                    <RotateCcw className={`h-5 w-5 transition-colors ${direction === 'ccw' ? 'text-primary' : ''}`} />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setDirection("cw")} aria-label="Rotate Clockwise" data-active={direction === 'cw'}>
                    <RotateCw className={`h-5 w-5 transition-colors ${direction === 'cw' ? 'text-primary' : ''}`} />
                </Button>
            </div>
            <div className="w-full md:w-auto flex items-center gap-3">
                <Label htmlFor="speed-slider" className="text-sm shrink-0">Speed</Label>
                <Slider
                    id="speed-slider"
                    min={0}
                    max={1}
                    step={0.1}
                    value={[speed]}
                    onValueChange={(value) => setSpeed(value[0])}
                    className="w-full md:w-[150px]"
                    aria-label="Rotation speed"
                />
            </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SphereWeaver;
