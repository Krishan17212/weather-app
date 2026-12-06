"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef } from "react";

type Range = [number, number];

export interface CloudLayer {
  count: number;
  color: string;
  top?: Range;
  size?: Range;
  opacity?: Range;
  speed?: Range;
  blur?: number;
}

/** Small seeded PRNG: the same clouds on the server and the client, so there's no hydration mismatch. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface CloudSpec {
  top: number;
  width: number;
  opacity: number;
  duration: number;
  progress: number;
  color: string;
  blur: number;
}

function Cloud({ spec }: { spec: CloudSpec }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.style.transform = `translateX(${-45 + spec.progress * 160}vw)`;
      return;
    }
    const controls = animate(el, { x: ["-45vw", "115vw"] }, { duration: spec.duration, ease: "linear", repeat: Infinity });
    // Start part-way across the sky so the screen isn't empty on load.
    controls.time = spec.progress * spec.duration;
    return () => controls.stop();
  }, [spec, reduced]);

  return (
    <div
      ref={ref}
      className="absolute left-0 will-change-transform"
      style={{
        top: `${spec.top}vh`,
        width: `${spec.width}vw`,
        color: spec.color,
        opacity: spec.opacity,
        filter: `blur(${spec.blur}px) drop-shadow(0 10px 20px rgba(0,0,0,.08))`,
        transform: `translateX(${-45 + spec.progress * 160}vw)`,
      }}
    >
      <svg viewBox="0 0 64 40" className="block h-auto w-full">
        <path d="M14 38h36a10 10 0 0 0 0-20a14 14 0 0 0-27-4a12 12 0 0 0-9 24z" fill="currentColor" />
      </svg>
    </div>
  );
}

export default function DriftClouds({ layers, seed }: { layers: CloudLayer[]; seed: number }) {
  const specs = useMemo(() => {
    const rand = mulberry32(seed);
    const r = ([a, b]: Range) => a + rand() * (b - a);
    return layers.flatMap((l) =>
      Array.from({ length: l.count }, () => ({
        top: r(l.top ?? [0, 45]),
        width: r(l.size ?? [18, 38]),
        opacity: r(l.opacity ?? [0.5, 0.9]),
        duration: r(l.speed ?? [70, 140]),
        progress: rand(),
        color: l.color,
        blur: l.blur ?? 0,
      })),
    );
  }, [layers, seed]);

  return (
    <>
      {specs.map((spec, i) => (
        <Cloud key={i} spec={spec} />
      ))}
    </>
  );
}
