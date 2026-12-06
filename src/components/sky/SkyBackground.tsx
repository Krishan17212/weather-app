"use client";

import { AnimatePresence, animate, motion } from "motion/react";
import { useEffect, useRef } from "react";
import type { Scene } from "@/lib/scene";
import DriftClouds, { type CloudLayer } from "./DriftClouds";
import Particles from "./Particles";

const GRADIENT: Record<Scene, string> = {
  "clear-day": "linear-gradient(180deg,#1673d1 0%,#3d9be9 45%,#94cdf5 100%)",
  "clear-night": "linear-gradient(180deg,#050822 0%,#121944 50%,#2a2461 100%)",
  cloudy: "linear-gradient(180deg,#5f7790 0%,#8ba0b5 50%,#b7c5d3 100%)",
  rain: "linear-gradient(180deg,#26313f 0%,#3e4c5e 55%,#5d6d80 100%)",
  thunder: "linear-gradient(180deg,#0e111b 0%,#1f2434 55%,#352f4b 100%)",
  snow: "linear-gradient(180deg,#8ea8c2 0%,#b9cadb 50%,#e6edf5 100%)",
  haze: "linear-gradient(180deg,#a8916f 0%,#cbb692 50%,#e9dcc4 100%)",
};

// Module-level so DriftClouds' memo stays stable.
const CLOUDS: Partial<Record<Scene, CloudLayer[]>> = {
  "clear-day": [{ count: 3, color: "#ffffff", top: [8, 40], size: [14, 22], opacity: [0.55, 0.8], speed: [110, 160], blur: 1 }],
  "clear-night": [{ count: 2, color: "#3b3f7a", top: [20, 50], size: [20, 30], opacity: [0.35, 0.5], speed: [140, 200], blur: 3 }],
  cloudy: [
    { count: 4, color: "#eef2f7", top: [-4, 20], size: [40, 60], opacity: [0.75, 0.95], speed: [90, 130], blur: 3 },
    { count: 5, color: "#ffffff", top: [12, 60], size: [22, 40], opacity: [0.6, 0.85], speed: [60, 100], blur: 1 },
  ],
  rain: [{ count: 6, color: "#6b7a8f", top: [-8, 22], size: [45, 70], opacity: [0.7, 0.95], speed: [70, 110], blur: 4 }],
  thunder: [{ count: 6, color: "#2f3547", top: [-10, 20], size: [50, 75], opacity: [0.8, 1], speed: [50, 80], blur: 5 }],
  snow: [{ count: 4, color: "#f1f5f9", top: [-6, 18], size: [40, 65], opacity: [0.7, 0.9], speed: [100, 150], blur: 4 }],
};

const FOG_COLOR: Partial<Record<Scene, string>> = {
  cloudy: "rgba(255,255,255,.18)",
  snow: "rgba(255,255,255,.35)",
  haze: "rgba(255,248,235,.45)",
};

function Fog({ top, height, duration, color, opacity = 1 }: { top: string; height: string; duration: number; color: string; opacity?: number }) {
  return (
    <motion.div
      className="absolute -left-[30%] w-[160%] rounded-[50%] blur-[30px]"
      style={{ top, height, background: color, opacity }}
      animate={{ x: ["0%", "12%"] }}
      transition={{ duration, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
    />
  );
}

function SunGlow() {
  return (
    <>
      <motion.div
        className="absolute rounded-full"
        style={{
          top: "-55vmax",
          right: "-48vmax",
          width: "140vmax",
          height: "140vmax",
          background: "repeating-conic-gradient(from 0deg,rgba(255,255,255,.16) 0deg 3deg,transparent 3deg 15deg)",
          maskImage: "radial-gradient(circle,#000 0,rgba(0,0,0,.6) 18%,transparent 45%)",
          WebkitMaskImage: "radial-gradient(circle,#000 0,rgba(0,0,0,.6) 18%,transparent 45%)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 160, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute rounded-full"
        style={{
          top: "-22vmax",
          right: "-14vmax",
          width: "70vmax",
          height: "70vmax",
          background:
            "radial-gradient(circle,rgba(255,250,215,1) 0,rgba(255,226,140,.75) 9%,rgba(255,200,90,.28) 24%,transparent 58%)",
        }}
        animate={{ scale: [1, 1.06, 1], opacity: [1, 0.9, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      {[
        { size: 90, top: "30vh", right: "32vw", opacity: 1 },
        { size: 40, top: "44vh", right: "44vw", opacity: 1 },
        { size: 140, top: "62vh", right: "58vw", opacity: 0.5 },
      ].map((f, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            width: f.size,
            height: f.size,
            top: f.top,
            right: f.right,
            opacity: f.opacity,
            background: "radial-gradient(circle,rgba(255,255,255,.35),transparent 70%)",
          }}
        />
      ))}
    </>
  );
}

function Moon() {
  return (
    <div
      className="absolute right-[8vw] top-[6vh] h-[120px] w-[120px] rounded-full"
      style={{
        background: "radial-gradient(circle at 38% 38%,#fffdf0 0,#ecebff 45%,#c9c8f0 70%)",
        boxShadow: "0 0 80px 30px rgba(199,210,254,.28),0 0 200px 80px rgba(129,140,248,.15)",
      }}
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 30% 60%,rgba(148,163,184,.35) 0 9%,transparent 10%),radial-gradient(circle at 62% 30%,rgba(148,163,184,.3) 0 6%,transparent 7%),radial-gradient(circle at 60% 70%,rgba(148,163,184,.25) 0 5%,transparent 6%)",
        }}
      />
    </div>
  );
}

/** Random lightning: a sky flash, and a visible bolt 70% of the time. */
function Lightning() {
  const flashRef = useRef<HTMLDivElement>(null);
  const boltRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const strike = () => {
      const flash = flashRef.current;
      const bolt = boltRef.current;
      if (flash && bolt) {
        const x = 15 + Math.random() * 70;
        flash.style.setProperty("--fx", `${x}%`);
        bolt.style.left = `calc(${x}% - 60px)`;
        animate(flash, { opacity: [0, 0.95, 0.15, 0.8, 0] }, { duration: 0.9, times: [0, 0.06, 0.12, 0.2, 1], ease: "easeOut" });
        if (Math.random() < 0.7) {
          animate(bolt, { opacity: [0, 1, 0.3, 1, 0] }, { duration: 0.5, times: [0, 0.08, 0.18, 0.3, 1], ease: "easeOut" });
        }
      }
      timer = setTimeout(strike, 3500 + Math.random() * 5000);
    };
    timer = setTimeout(strike, 900);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <div
        ref={flashRef}
        className="pointer-events-none absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(ellipse at var(--fx,50%) 0%,rgba(225,230,255,.95),rgba(180,190,255,.35) 45%,transparent 75%)",
        }}
      />
      <svg
        ref={boltRef}
        viewBox="0 0 120 400"
        className="absolute top-0 w-[120px] opacity-0"
        style={{ filter: "drop-shadow(0 0 18px rgba(200,210,255,.9))" }}
      >
        <path d="M70 0 L40 150 L68 150 L30 300 L52 300 L20 400 L95 230 L66 230 L98 110 L72 110 L95 0Z" fill="rgba(235,240,255,.95)" />
      </svg>
    </>
  );
}

function SceneDecor({ scene }: { scene: Scene }) {
  const clouds = CLOUDS[scene];
  const fog = FOG_COLOR[scene];
  return (
    <>
      {scene === "clear-day" && <SunGlow />}
      {scene === "clear-night" && <Moon />}
      {scene === "haze" && (
        <div
          className="absolute right-[14vw] top-[8vh] h-[200px] w-[200px] rounded-full blur-[2px]"
          style={{ background: "radial-gradient(circle,rgba(255,244,214,.95) 0,rgba(255,226,170,.6) 30%,rgba(255,210,150,0) 70%)" }}
        />
      )}
      {clouds && <DriftClouds layers={clouds} seed={scene.length * 97 + scene.charCodeAt(0)} />}
      {fog && scene === "haze" && <Fog top="30vh" height="22vh" duration={22} color={fog} />}
      {fog && (scene === "haze" || scene === "cloudy") && <Fog top="55vh" height="26vh" duration={30} color={fog} opacity={0.8} />}
      {fog && (scene === "haze" || scene === "snow") && <Fog top="78vh" height="30vh" duration={26} color={fog} />}
      {scene === "thunder" && <Lightning />}
    </>
  );
}

interface SkyBackgroundProps {
  scene: Scene;
  dim: 0 | 1 | 2;
  lift: boolean;
}

export default function SkyBackground({ scene, dim, lift }: SkyBackgroundProps) {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden bg-[#0b1220]">
      <AnimatePresence initial={false}>
        <motion.div
          key={scene}
          className="absolute inset-0 overflow-hidden"
          style={{ background: GRADIENT[scene] }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
        >
          <SceneDecor scene={scene} />
        </motion.div>
      </AnimatePresence>
      <Particles scene={scene} />
      <motion.div
        className="pointer-events-none absolute inset-0"
        initial={false}
        animate={{ opacity: dim ? 1 : 0, backgroundColor: dim === 2 ? "rgba(1,3,10,0.70)" : "rgba(1,3,10,0.45)" }}
        transition={{ duration: 0.8 }}
      />
      <motion.div
        className="pointer-events-none absolute inset-0 bg-white/[.18]"
        initial={false}
        animate={{ opacity: lift ? 1 : 0 }}
        transition={{ duration: 0.8 }}
      />
    </div>
  );
}
