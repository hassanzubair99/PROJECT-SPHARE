"use client";

import React, { useEffect, useRef } from 'react';

interface PixelatedTextProps {
  text: string;
  className?: string;
}

const PixelatedText: React.FC<PixelatedTextProps> = ({ text, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number>();
  const lastText = useRef<string>(text);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    const animate = () => {
      frame++;
      draw(text, frame);
      animationFrameId.current = requestAnimationFrame(animate);
    };

    const draw = (textToDraw: string, time: number) => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const { width, height } = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      ctx.imageSmoothingEnabled = false;

      const style = getComputedStyle(document.documentElement);
      const primaryColor = style.getPropertyValue('--primary').trim();

      const fontSize = parseInt(getComputedStyle(parent).fontSize, 10);
      ctx.font = `bold ${fontSize}px "Press Start 2P", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      ctx.fillStyle = `hsl(${primaryColor})`;

      const x = width / 2;
      const y = height / 2;
      
      const pixelSize = Math.max(1, 15 - Math.floor(time / 4));

      if (pixelSize > 1) {
        // Draw low-res version for pixelation effect
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        if (!tempCtx) return;

        tempCanvas.width = width / pixelSize;
        tempCanvas.height = height / pixelSize;
        tempCtx.imageSmoothingEnabled = false;
        tempCtx.font = ctx.font;
        tempCtx.textAlign = 'center';
        tempCtx.textBaseline = 'middle';
        tempCtx.fillStyle = `hsl(${primaryColor})`;
        tempCtx.fillText(textToDraw, tempCanvas.width / 2, tempCanvas.height / 2);

        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(tempCanvas, 0, 0, width, height);

      } else {
         if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
         }
         // Final high-res render
         ctx.clearRect(0, 0, width, height);
         ctx.fillText(textToDraw, x, y);
      }
    };

    const observer = new MutationObserver(() => {
        if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
        }
        animate();
    });
    observer.observe(document.documentElement, {attributes: true, attributeFilter: ['style', 'class']})

    if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
    }
    animate();
    lastText.current = text;


    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
      observer.disconnect();
    };
  }, [text]);

  return <canvas ref={canvasRef} className={className} style={{ width: '100%', height: '100%' }} />;
};

export default PixelatedText;
