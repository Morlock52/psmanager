"use client";

import { useRef, useEffect } from "react";
import { useAppState } from "@/contexts/app-state";

interface MatrixRainProps {
  className?: string;
}

const CHARS = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF";

export function MatrixRain({ className }: MatrixRainProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { mode } = useAppState();
  const modeRef = useRef(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let columns: number[] = [];

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const colCount = Math.floor(canvas.width / 14);
      columns = Array(colCount).fill(0).map(() => Math.random() * canvas.height);
    };

    resize();
    window.addEventListener("resize", resize);

    const getConfig = () => {
      switch (modeRef.current) {
        case "streaming":
          return { color: "#00ff41", speed: 1.5, opacity: 0.08, brightness: 1.2 };
        case "running":
          return { color: "#ffb800", speed: 2, opacity: 0.06, brightness: 1 };
        case "error":
          return { color: "#ff00ff", speed: 3, opacity: 0.1, brightness: 1.5 };
        case "success":
          return { color: "#00ff41", speed: 2.5, opacity: 0.1, brightness: 1.5 };
        default:
          return { color: "#00ff41", speed: 0.8, opacity: 0.04, brightness: 0.8 };
      }
    };

    const draw = () => {
      const config = getConfig();

      ctx.fillStyle = `rgba(10, 10, 15, ${config.opacity})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = "12px JetBrains Mono, monospace";

      for (let i = 0; i < columns.length; i++) {
        const char = CHARS[Math.floor(Math.random() * CHARS.length)];
        const x = i * 14;
        const y = columns[i];

        // Lead character is brighter
        ctx.fillStyle = config.color;
        ctx.globalAlpha = config.brightness;
        ctx.fillText(char, x, y);

        // Trail characters dimmer
        ctx.globalAlpha = config.brightness * 0.4;
        const trailChar = CHARS[Math.floor(Math.random() * CHARS.length)];
        ctx.fillText(trailChar, x, y - 14);

        ctx.globalAlpha = 1;

        if (y > canvas.height && Math.random() > 0.975) {
          columns[i] = 0;
        }
        columns[i] += 14 * config.speed;
      }

      animationId = requestAnimationFrame(draw);
    };

    // Check for reduced motion preference
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) {
      draw();
    }

    // Pause when tab is hidden
    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(animationId);
      } else {
        cancelAnimationFrame(animationId);
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!prefersReduced) {
          draw();
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-none ${className || ""}`}
      style={{ zIndex: 0 }}
    />
  );
}
