"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import type { Scene } from "@/lib/scene";

type FxMode = "none" | "rain" | "storm" | "snow" | "stars" | "dust";

const FX_FOR: Record<Scene, FxMode> = {
  "clear-day": "none",
  "clear-night": "stars",
  cloudy: "none",
  rain: "rain",
  thunder: "storm",
  snow: "snow",
  haze: "dust",
};

interface Particle {
  x: number;
  y: number;
  /** length (rain) or radius (others) */
  size: number;
  /** speed */
  v: number;
  /** alpha (rain) or phase (others) */
  p: number;
}

/**
 * Rain, snow, stars and dust on one canvas. Hundreds of particles are a canvas
 * job, not a DOM/Motion one. requestAnimationFrame pauses in hidden tabs.
 */
export default function Particles({ scene }: { scene: Scene }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const mode = FX_FOR[scene];

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let W = 0;
    let H = 0;
    let parts: Particle[] = [];
    let shooting: { x: number; y: number; life: number } | null = null;
    let raf = 0;
    let last = 0;
    const R = Math.random;

    const init = () => {
      const area = (W * H) / (1440 * 900);
      const make = (n: number, fn: () => Particle) => Array.from({ length: Math.round(n * area) }, fn);
      if (mode === "rain" || mode === "storm") {
        const storm = mode === "storm";
        parts = make(storm ? 320 : 180, () => ({
          x: R() * W * 1.2,
          y: R() * H,
          size: 14 + R() * 18,
          v: (storm ? 17 : 12) + R() * 6,
          p: 0.18 + R() * 0.35,
        }));
      } else if (mode === "snow") {
        parts = make(150, () => ({ x: R() * W, y: R() * H, size: 0.8 + R() * 2.8, v: 0.4 + R() * 1.1, p: R() * 6.28 }));
      } else if (mode === "stars") {
        parts = make(220, () => ({ x: R() * W, y: R() * H * 0.85, size: R() * 1.4 + 0.3, v: 0.5 + R() * 2, p: R() * 6.28 }));
      } else if (mode === "dust") {
        parts = make(70, () => ({ x: R() * W, y: R() * H, size: 0.8 + R() * 1.8, v: 0.15 + R() * 0.35, p: R() * 6.28 }));
      } else {
        parts = [];
      }
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      init();
      if (reduced) draw(0);
    };

    const draw = (t: number) => {
      const dt = Math.min(3, (t - last) / 16.7 || 1);
      last = t;
      ctx.clearRect(0, 0, W, H);

      if (mode === "rain" || mode === "storm") {
        const slant = mode === "storm" ? -0.28 : -0.16;
        ctx.lineCap = "round";
        ctx.lineWidth = 1.2;
        for (const p of parts) {
          ctx.strokeStyle = `rgba(210,225,255,${p.p})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + slant * p.size, p.y + p.size);
          ctx.stroke();
          p.y += p.v * dt;
          p.x += slant * p.v * dt;
          if (p.y > H) {
            p.y = -p.size;
            p.x = R() * W * 1.2;
          }
        }
      } else if (mode === "snow") {
        ctx.fillStyle = "rgba(255,255,255,.92)";
        for (const p of parts) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, 6.28);
          ctx.fill();
          p.y += p.v * dt;
          p.x += Math.sin(t / 1400 + p.p) * 0.5 * dt;
          if (p.y > H + 5) {
            p.y = -5;
            p.x = R() * W;
          }
        }
      } else if (mode === "stars") {
        for (const p of parts) {
          ctx.fillStyle = `rgba(255,255,240,${0.35 + 0.65 * Math.abs(Math.sin((t / 1000) * p.v + p.p))})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, 6.28);
          ctx.fill();
        }
        if (!reduced && !shooting && R() < 0.004) shooting = { x: R() * W * 0.7 + W * 0.2, y: R() * H * 0.3, life: 1 };
        if (shooting) {
          const s = shooting;
          const len = 140;
          const g = ctx.createLinearGradient(s.x, s.y, s.x + len, s.y - len * 0.45);
          g.addColorStop(0, `rgba(255,255,255,${s.life})`);
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x + len, s.y - len * 0.45);
          ctx.stroke();
          s.x -= 11 * dt;
          s.y += 5 * dt;
          s.life -= 0.022 * dt;
          if (s.life <= 0) shooting = null;
        }
      } else if (mode === "dust") {
        for (const p of parts) {
          ctx.fillStyle = `rgba(255,244,220,${0.25 + 0.25 * Math.sin(t / 900 + p.p)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, 6.28);
          ctx.fill();
          p.x += p.v * dt;
          p.y += Math.sin(t / 2000 + p.p) * 0.15 * dt;
          if (p.x > W + 5) p.x = -5;
        }
      }
      if (!reduced && mode !== "none") raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduced && mode !== "none") raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, W, H);
    };
  }, [mode, reduced]);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />;
}
