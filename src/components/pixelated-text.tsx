"use client";

import React, { useEffect, useRef } from 'react';

interface PixelatedTextProps {
  text: string;
  className?: string;
}

const PixelatedText: React.FC<PixelatedTextProps> = ({ text, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number>();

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
      canvas.width = width * devicePixelRatio;
      canvas.height = height * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
      ctx.clearRect(0, 0, width, height);

      const fontSize = parseInt(getComputedStyle(parent).fontSize, 10);
      ctx.font = `bold ${fontSize}px ${getComputedStyle(parent).fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Get text color from parent element
      const computedStyle = getComputedStyle(parent);
      const textColor = computedStyle.color;
      ctx.fillStyle = textColor;


      const metrics = ctx.measureText(textToDraw);
      const textWidth = metrics.width;
      const textHeight = fontSize;
      const x = width / 2;
      const y = height / 2;
      
      ctx.fillText(textToDraw, x, y);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      ctx.clearRect(0, 0, width, height);

      const pixelSize = Math.max(1, 10 - Math.floor(time / 8));

      for (let j = 0; j < canvas.height; j += pixelSize) {
        for (let i = 0; i < canvas.width; i += pixelSize) {
          const index = (i + j * canvas.width) * 4;
          if (data[index + 3] > 128) {
            const r = data[index];
            const g = data[index + 1];
            const b = data[index + 2];
            ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
            ctx.fillRect(i / devicePixelRatio, j / devicePixelRatio, pixelSize, pixelSize);
          }
        }
      }

      if (pixelSize === 1 && animationFrameId.current) {
         cancelAnimationFrame(animationFrameId.current);
         // Keep the final text rendered
         ctx.clearRect(0, 0, width, height);
         ctx.fillText(textToDraw, x, y);
      }
    };

    if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
    }
    animate();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [text]);

  return <canvas ref={canvasRef} className={className} style={{ width: '100%', height: '100%' }} />;
};

export default PixelatedText;
