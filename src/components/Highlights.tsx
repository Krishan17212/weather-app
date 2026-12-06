"use client";

import { motion, type TargetAndTransition } from "motion/react";
import type { ReactNode } from "react";
import { LuDroplet, LuEye, LuGauge, LuSunrise, LuWind } from "react-icons/lu";
import { clamp, compassDirection, formatDuration } from "@/lib/format";
import type { WeatherData } from "@/lib/weather";
import { Glass, stagger } from "./ui/Glass";

const spring = { type: "spring", stiffness: 120, damping: 18 } as const;

const CHIP = {
  wind: { bg: "linear-gradient(135deg,#38bdf8,#6366f1)", glow: "rgba(99,102,241,.55)" },
  hum: { bg: "linear-gradient(135deg,#22d3ee,#0284c7)", glow: "rgba(14,165,233,.55)" },
  vis: { bg: "linear-gradient(135deg,#c084fc,#7c3aed)", glow: "rgba(124,58,237,.55)" },
  pres: { bg: "linear-gradient(135deg,#fb7185,#e11d48)", glow: "rgba(225,29,72,.5)" },
  sun: { bg: "linear-gradient(135deg,#fcd34d,#f97316)", glow: "rgba(249,115,22,.55)" },
};

function Label({ chip, icon, idle, children }: { chip: keyof typeof CHIP; icon: ReactNode; idle?: TargetAndTransition; children: ReactNode }) {
  const c = CHIP[chip];
  return (
    <span className="flex items-center gap-2.5 text-[13px] font-medium text-muted">
      <span
        className="grid h-[34px] w-[34px] flex-none place-items-center rounded-[11px] text-lg text-white"
        style={{ background: c.bg, boxShadow: `inset 0 1px 0 rgba(255,255,255,.45), 0 6px 14px -4px ${c.glow}` }}
      >
        <motion.span className="grid place-items-center" animate={idle}>
          {icon}
        </motion.span>
      </span>
      {children}
    </span>
  );
}

function Value({ value, unit, className = "" }: { value: ReactNode; unit?: string; className?: string }) {
  return (
    <div className={`text-[26px] font-semibold tracking-[-0.03em] tabular-nums sm:text-[30px] ${className}`}>
      {value}
      {unit && <small className="ml-0.5 text-[15px] font-medium text-muted">{unit}</small>}
    </div>
  );
}

const Hint = ({ children, wrap = false }: { children: ReactNode; wrap?: boolean }) => (
  <div className={`${wrap ? "" : "whitespace-nowrap"} text-[13px] text-muted`}>{children}</div>
);

function Bar({ pct, gradient }: { pct: number; gradient: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-track">
      <motion.i
        className="block h-full rounded-[inherit]"
        style={{ background: gradient }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={spring}
      />
    </div>
  );
}

const tile = "flex min-h-[150px] flex-col justify-between gap-3.5 sm:min-h-[170px]";

export default function Highlights({ data }: { data: WeatherData }) {
  const { current, sun } = data;
  const wind = current.windKmh;
  const hum = current.humidity;
  const vis = current.visibilityKm;
  const pres = current.pressure;

  // Sun position along the arc, from sunrise (0) to sunset (1).
  const now = Date.now() / 1000;
  const f = clamp((now - sun.rise) / (sun.set - sun.rise));
  const angle = Math.PI * f;
  const sx = 100 - 90 * Math.cos(angle);
  const sy = 96 - 90 * Math.sin(angle);
  const sunHint =
    now < sun.rise ? `of daylight · rises at ${sun.riseLabel}` : now > sun.set ? "of daylight · sun has set" : `of daylight · ${formatDuration(sun.set - now)} left`;

  return (
    <motion.section
      aria-label="Today's highlights"
      variants={stagger}
      className="col-span-12 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:col-span-7"
    >
      <Glass className={tile}>
        <Label chip="wind" icon={<LuWind />} idle={{ x: [0, 2, 0], transition: { duration: 2.4, repeat: Infinity, ease: "easeInOut" } }}>
          Wind
        </Label>
        <div className="flex items-center justify-between gap-2.5">
          <div>
            <Value value={wind} unit="km/h" />
            <Hint>
              {compassDirection(current.windDeg)} · {wind < 12 ? "light" : wind < 30 ? "moderate" : "strong"}
            </Hint>
          </div>
          <svg viewBox="0 0 64 64" className="h-[52px] w-[52px] flex-none sm:h-16 sm:w-16" aria-hidden>
            <circle cx="32" cy="32" r="28" fill="none" stroke="var(--track)" strokeWidth="2" />
            <circle cx="32" cy="32" r="28" fill="none" stroke="var(--muted)" strokeWidth="2" strokeDasharray="1 8.8" opacity=".6" />
            <text x="32" y="13" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--muted)">
              N
            </text>
            <motion.g
              style={{ transformOrigin: "32px 32px" }}
              initial={{ rotate: 0 }}
              animate={{ rotate: current.windDeg }}
              transition={{ type: "spring", stiffness: 60, damping: 10 }}
            >
              <path d="M32 15l6 19h-12z" fill="url(#gDrop)" />
              <path d="M32 49l-6-15h12z" fill="var(--track)" />
            </motion.g>
            <circle cx="32" cy="32" r="3.2" fill="var(--text)" />
          </svg>
        </div>
      </Glass>

      <Glass className={tile}>
        <Label chip="hum" icon={<LuDroplet />} idle={{ y: [0, -2, 0], transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" } }}>
          Humidity
        </Label>
        <div>
          <Value value={hum} unit="%" />
          <Hint>{hum < 40 ? "Dry" : hum <= 60 ? "Comfortable" : hum <= 80 ? "Humid" : "Very humid"}</Hint>
        </div>
        <Bar pct={hum} gradient="linear-gradient(90deg,#22d3ee,#0284c7)" />
      </Glass>

      <Glass className={tile}>
        <Label chip="vis" icon={<LuEye />}>
          Visibility
        </Label>
        <div>
          <Value value={vis} unit="km" />
          <Hint>{vis >= 8 ? "Clear view" : vis >= 4 ? "Moderate" : "Poor visibility"}</Hint>
        </div>
        <Bar pct={Math.min(100, vis * 10)} gradient="linear-gradient(90deg,#c084fc,#7c3aed)" />
      </Glass>

      <Glass className={tile}>
        <Label chip="pres" icon={<LuGauge />}>
          Pressure
        </Label>
        <svg viewBox="0 0 120 64" className="w-full max-w-[150px]" aria-hidden>
          <path d="M10 58a50 50 0 0 1 100 0" fill="none" stroke="var(--track)" strokeWidth="9" strokeLinecap="round" />
          <motion.path
            d="M10 58a50 50 0 0 1 100 0"
            fill="none"
            stroke="url(#gGauge)"
            strokeWidth="9"
            strokeLinecap="round"
            initial={{ pathLength: 0, pathSpacing: 1 }}
            animate={{ pathLength: clamp((pres - 980) / 60, 0.02, 1), pathSpacing: 1 }}
            transition={spring}
          />
        </svg>
        <div>
          <Value value={pres} unit="hPa" />
          <Hint>{pres < 1005 ? "Low · unsettled" : pres > 1020 ? "High" : "Normal"}</Hint>
        </div>
      </Glass>

      <Glass className={`${tile} col-span-2`}>
        <Label chip="sun" icon={<LuSunrise />}>
          Sunrise &amp; sunset
        </Label>
        <div className="flex flex-wrap items-end gap-4 sm:flex-nowrap">
          <div className="flex-1 basis-full sm:max-w-[320px] sm:basis-auto">
            <svg viewBox="0 0 200 104" className="w-full overflow-visible" aria-hidden>
              <path d="M10 96A90 90 0 0 1 190 96" fill="none" stroke="var(--track)" strokeWidth="3" strokeDasharray="4 6" strokeLinecap="round" />
              <motion.path
                d="M10 96A90 90 0 0 1 190 96"
                fill="none"
                stroke="url(#gRay)"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0, pathSpacing: 1 }}
                animate={{ pathLength: Math.max(f, 0.001), pathSpacing: 1, opacity: f > 0 ? 1 : 0 }}
                transition={{ duration: 1.2, ease: "easeInOut" }}
              />
              <line x1="0" y1="96" x2="200" y2="96" stroke="var(--divider)" strokeWidth="2" />
              <motion.circle r="18" fill="url(#gSunGlow)" initial={{ cx: 10, cy: 96 }} animate={{ cx: sx, cy: sy }} transition={{ duration: 1.2, ease: "easeInOut" }} />
              <motion.circle r="9" fill="url(#gSunCore)" initial={{ cx: 10, cy: 96 }} animate={{ cx: sx, cy: sy }} transition={{ duration: 1.2, ease: "easeInOut" }} />
            </svg>
            <div className="mt-1.5 flex justify-between text-[13px] tabular-nums text-muted">
              <span>
                Sunrise<b className="block text-base font-semibold text-fg">{sun.riseLabel}</b>
              </span>
              <span className="text-right">
                Sunset<b className="block text-base font-semibold text-fg">{sun.setLabel}</b>
              </span>
            </div>
          </div>
          <div className="min-w-[120px] flex-1">
            <Value value={formatDuration(sun.set - sun.rise)} className="!text-2xl" />
            <Hint wrap>{sunHint}</Hint>
          </div>
        </div>
      </Glass>
    </motion.section>
  );
}
