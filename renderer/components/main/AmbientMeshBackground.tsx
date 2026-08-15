import React, { useEffect, useRef, useState } from "react";
import { useThemePreset } from "@/context/themePresetContext";
import { spatialEngine } from "@/lib/spatialAudioEngine";

interface AmbientMeshBackgroundProps {
  coverUrl?: string;
  className?: string;
}

export const AmbientMeshBackground: React.FC<AmbientMeshBackgroundProps> = ({
  coverUrl,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { presetInfo } = useThemePreset();
  const [extractedColors, setExtractedColors] = useState<[string, string]>([
    presetInfo.primaryColor || "#00f0ff",
    presetInfo.secondaryColor || "#ff007f",
  ]);

  // Dynamic Image Color Extractor (Extracts dominant avatar colors with boosted vibrancy)
  useEffect(() => {
    if (!coverUrl) return;

    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = coverUrl;

    img.onload = () => {
      try {
        const offCanvas = document.createElement("canvas");
        offCanvas.width = 32;
        offCanvas.height = 32;
        const offCtx = offCanvas.getContext("2d");
        if (!offCtx) return;

        offCtx.drawImage(img, 0, 0, 32, 32);
        const data = offCtx.getImageData(0, 0, 32, 32).data;

        // Sample Top-Left Region & Bottom-Right Region
        let r1 = 0, g1 = 0, b1 = 0, count1 = 0;
        let r2 = 0, g2 = 0, b2 = 0, count2 = 0;

        for (let y = 0; y < 16; y++) {
          for (let x = 0; x < 16; x++) {
            const idx = (y * 32 + x) * 4;
            r1 += data[idx];
            g1 += data[idx + 1];
            b1 += data[idx + 2];
            count1++;
          }
        }

        for (let y = 16; y < 32; y++) {
          for (let x = 16; x < 32; x++) {
            const idx = (y * 32 + x) * 4;
            r2 += data[idx];
            g2 += data[idx + 1];
            b2 += data[idx + 2];
            count2++;
          }
        }

        // Boost color vibrancy & saturation for vivid bright ambient glow
        const boostColor = (r: number, g: number, b: number, count: number) => {
          let avgR = r / count;
          let avgG = g / count;
          let avgB = b / count;
          const maxVal = Math.max(avgR, avgG, avgB, 1);
          // Scale to make colors bright and vivid
          const factor = Math.max(1.2, 200 / maxVal);
          return `rgb(${Math.min(255, Math.round(avgR * factor))}, ${Math.min(255, Math.round(avgG * factor))}, ${Math.min(255, Math.round(avgB * factor))})`;
        };

        const color1 = boostColor(r1, g1, b1, count1);
        const color2 = boostColor(r2, g2, b2, count2);

        setExtractedColors([color1, color2]);
      } catch (e) {
        setExtractedColors([
          presetInfo.primaryColor || "#00f0ff",
          presetInfo.secondaryColor || "#ff007f",
        ]);
      }
    };
  }, [coverUrl, presetInfo]);

  // Audio-Reactive Moving Canvas Renderer
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animFrame: number;
    let time = 0;

    const handleResize = () => {
      if (canvas && canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth || window.innerWidth;
        canvas.height = canvas.parentElement.clientHeight || window.innerHeight;
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    const [color1, color2] = extractedColors;

    const render = () => {
      const energy = spatialEngine.getAudioEnergy();
      const speed = 0.005 + energy.overall * 0.015;
      time += speed;

      const w = canvas.width || window.innerWidth;
      const h = canvas.height || window.innerHeight;

      ctx.clearRect(0, 0, w, h);

      // Deep vibrant ambient base
      ctx.fillStyle = "#050811";
      ctx.fillRect(0, 0, w, h);

      const bassPulse = 1.0 + energy.low * 0.5;
      const brightness = Math.min(1.0, 0.75 + energy.overall * 0.35);

      // Blob 1: Top-Left Artwork Color
      const x1 = w * 0.25 + Math.sin(time * 0.8) * 160;
      const y1 = h * 0.25 + Math.cos(time * 0.9) * 120;
      const r1 = (w * 0.55) * bassPulse;
      const g1 = ctx.createRadialGradient(x1, y1, 10, x1, y1, Math.max(10, r1));
      g1.addColorStop(0, color1);
      g1.addColorStop(1, "transparent");

      ctx.globalAlpha = brightness;
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(x1, y1, Math.max(10, r1), 0, Math.PI * 2);
      ctx.fill();

      // Blob 2: Bottom-Right Artwork Color
      const x2 = w * 0.75 + Math.cos(time * 0.7) * 180;
      const y2 = h * 0.75 + Math.sin(time * 0.8) * 140;
      const r2 = (w * 0.6) * bassPulse;
      const g2 = ctx.createRadialGradient(x2, y2, 10, x2, y2, Math.max(10, r2));
      g2.addColorStop(0, color2);
      g2.addColorStop(1, "transparent");

      ctx.globalAlpha = brightness;
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(x2, y2, Math.max(10, r2), 0, Math.PI * 2);
      ctx.fill();

      // Blob 3: Top-Right Vivid Accent
      const x3 = w * 0.8 + Math.sin(time * 0.6) * 130;
      const y3 = h * 0.2 + Math.cos(time * 0.7) * 100;
      const r3 = (w * 0.45) * (1.0 + energy.high * 0.6);
      const g3 = ctx.createRadialGradient(x3, y3, 5, x3, y3, Math.max(5, r3));
      g3.addColorStop(0, color1);
      g3.addColorStop(1, "transparent");

      ctx.globalAlpha = Math.min(1.0, 0.65 + energy.high * 0.4);
      ctx.fillStyle = g3;
      ctx.beginPath();
      ctx.arc(x3, y3, Math.max(5, r3), 0, Math.PI * 2);
      ctx.fill();

      // Blob 4: Bottom-Left Dynamic Motion Accent
      const x4 = w * 0.2 + Math.cos(time * 0.9) * 140;
      const y4 = h * 0.8 + Math.sin(time * 0.7) * 110;
      const r4 = (w * 0.5) * (1.0 + energy.low * 0.4);
      const g4 = ctx.createRadialGradient(x4, y4, 5, x4, y4, Math.max(5, r4));
      g4.addColorStop(0, color2);
      g4.addColorStop(1, "transparent");

      ctx.globalAlpha = Math.min(1.0, 0.6 + energy.low * 0.4);
      ctx.fillStyle = g4;
      ctx.beginPath();
      ctx.arc(x4, y4, Math.max(5, r4), 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1.0;
      animFrame = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animFrame);
      window.removeEventListener("resize", handleResize);
    };
  }, [extractedColors]);

  return (
    <div className={`fixed inset-0 w-full h-full pointer-events-none overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover blur-3xl scale-125 transition-all duration-700 opacity-100"
      />
      <div className="absolute inset-0 bg-black/15 backdrop-blur-xl" />
    </div>
  );
};
