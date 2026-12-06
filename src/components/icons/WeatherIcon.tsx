"use client";

import { motion, type Transition } from "motion/react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/format";
import type { IconName } from "@/lib/scene";

/* Rotate/scale SVG parts around their own centre. */
const own: CSSProperties = { transformBox: "fill-box", transformOrigin: "center" };
const loop = (duration: number, extra: Transition = {}): Transition => ({
  duration,
  repeat: Infinity,
  ease: "easeInOut",
  ...extra,
});

const CLOUD_F = "M17 52h30a10 10 0 0 0 0-20a14 14 0 0 0-27-3.5A11.5 11.5 0 0 0 17 52z";
const CLOUD_B = "M30 40h22a8 8 0 0 0 0-16a11 11 0 0 0-21-3a9 9 0 0 0-1 19z";

function Sun({ cx = 32, cy = 32, s = 1 }: { cx?: number; cy?: number; s?: number }) {
  return (
    <>
      <motion.circle
        cx={cx}
        cy={cy}
        r={24 * s}
        fill="url(#gSunGlow)"
        style={own}
        animate={{ scale: [1, 1.06, 1], opacity: [1, 0.9, 1] }}
        transition={loop(3.2)}
      />
      <motion.g style={own} animate={{ rotate: 360 }} transition={loop(14, { ease: "linear" })}>
        {Array.from({ length: 8 }, (_, k) => (
          <rect
            key={k}
            x={cx - 2 * s}
            y={cy - 24 * s}
            width={4 * s}
            height={8 * s}
            rx={2 * s}
            fill="url(#gRay)"
            transform={`rotate(${k * 45} ${cx} ${cy})`}
          />
        ))}
      </motion.g>
      <circle cx={cx} cy={cy} r={13 * s} fill="url(#gSunCore)" />
      <ellipse cx={cx - 4.5 * s} cy={cy - 5 * s} rx={4.5 * s} ry={3 * s} fill="#fff" opacity=".55" />
    </>
  );
}

function Moon({ tx = 0, ty = 0, s = 1 }: { tx?: number; ty?: number; s?: number }) {
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`}>
      <motion.circle
        cx="30"
        cy="32"
        r="26"
        fill="url(#gMoonGlow)"
        style={own}
        animate={{ scale: [1, 1.06, 1], opacity: [1, 0.9, 1] }}
        transition={loop(3.2)}
      />
      <path
        d="M36 9A23 23 0 1 0 55 44A18 18 0 0 1 36 9Z"
        fill="url(#gMoon)"
        stroke="#8b93d6"
        strokeOpacity=".45"
        strokeWidth="1.2"
      />
      <circle cx="20" cy="38" r="3.2" fill="#aab0dd" opacity=".45" />
      <circle cx="27" cy="48" r="2.2" fill="#aab0dd" opacity=".4" />
      <circle cx="17" cy="27" r="2" fill="#aab0dd" opacity=".35" />
    </g>
  );
}

function Sparkle({ x, y, r, delay = 0 }: { x: number; y: number; r: number; delay?: number }) {
  return (
    <motion.path
      d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`}
      fill="#fff6c2"
      style={own}
      animate={{ scale: [1, 0.4, 1], opacity: [1, 0.35, 1] }}
      transition={loop(2.2, { delay })}
    />
  );
}

function Clouds({ dark = false, ty = 0, back = true }: { dark?: boolean; ty?: number; back?: boolean }) {
  return (
    <g transform={`translate(0 ${ty})`}>
      {back && (
        <motion.path
          d={CLOUD_B}
          fill={`url(#${dark ? "gCloudDB" : "gCloudB"})`}
          animate={{ x: [0, -2.2, 0] }}
          transition={loop(6)}
        />
      )}
      <motion.g animate={{ x: [0, 2.2, 0] }} transition={loop(5)}>
        <path
          d={CLOUD_F}
          fill={`url(#${dark ? "gCloudD" : "gCloud"})`}
          stroke={dark ? "none" : "#94a3b8"}
          strokeOpacity=".35"
          strokeWidth=".8"
        />
        <ellipse cx="27" cy="34" rx="7" ry="2.6" fill="#fff" opacity={dark ? 0.25 : 0.8} />
      </motion.g>
    </g>
  );
}

function Drop({ x, y, delay }: { x: number; y: number; delay: number }) {
  return (
    <motion.path
      d={`M${x} ${y}c0 0-3 4.3-3 6.4a3 3 0 0 0 6 0c0-2.1-3-6.4-3-6.4z`}
      fill="url(#gDrop)"
      initial={{ opacity: 0 }}
      animate={{ y: [-3, 9], opacity: [0, 1, 0] }}
      transition={{ duration: 1.1, repeat: Infinity, ease: [0.5, 0, 1, 1], delay, times: [0, 0.2, 1] }}
    />
  );
}

function Flake({ x, y, delay }: { x: number; y: number; delay: number }) {
  return (
    <motion.g
      stroke="#60a5fa"
      strokeWidth="1.7"
      strokeLinecap="round"
      style={own}
      initial={{ opacity: 0 }}
      animate={{ x: [0, 2], y: [-3, 10], rotate: [0, 120], opacity: [0, 1, 0] }}
      transition={{ duration: 2.6, repeat: Infinity, ease: "linear", delay, times: [0, 0.2, 1] }}
    >
      <path d={`M${x} ${y - 3.6}V${y + 3.6}M${x - 3.1} ${y - 1.8}L${x + 3.1} ${y + 1.8}M${x - 3.1} ${y + 1.8}L${x + 3.1} ${y - 1.8}`} />
      <circle cx={x} cy={y} r="1.3" fill="#e0f2fe" stroke="none" />
    </motion.g>
  );
}

function Band({ x1, x2, y, warm = false, delay = 0 }: { x1: number; x2: number; y: number; warm?: boolean; delay?: number }) {
  return (
    <motion.path
      d={`M${x1} ${y}H${x2}`}
      stroke={`url(#${warm ? "gBandWarm" : "gBand"})`}
      strokeWidth="4.2"
      strokeLinecap="round"
      animate={{ x: [0, 4] }}
      transition={loop(3.4, { repeatType: "reverse", delay })}
    />
  );
}

function Bolt() {
  return (
    <motion.path
      d="M35 38l-9 13h7l-4 11 12-15h-7l4-9z"
      fill="url(#gBolt)"
      stroke="#f59e0b"
      strokeWidth=".8"
      strokeLinejoin="round"
      animate={{ opacity: [1, 1, 0.25, 1, 0.35, 1, 1] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: "linear", times: [0, 0.45, 0.47, 0.5, 0.54, 0.58, 1] }}
    />
  );
}

const ART: Record<IconName, () => ReactNode> = {
  "clear-day": () => <Sun />,
  "clear-night": () => (
    <>
      <Moon />
      <Sparkle x={52} y={12} r={3.4} />
      <Sparkle x={58} y={26} r={2.4} delay={1.1} />
    </>
  ),
  "partly-day": () => (
    <>
      <g transform="translate(-6 -8)">
        <Sun s={0.78} />
      </g>
      <Clouds ty={2} back={false} />
    </>
  ),
  "partly-night": () => (
    <>
      <Moon tx={-4} ty={-6} s={0.72} />
      <Clouds ty={2} back={false} />
    </>
  ),
  cloudy: () => <Clouds ty={-2} />,
  rain: () => (
    <>
      <Clouds dark ty={-8} />
      <Drop x={23} y={47} delay={0} />
      <Drop x={33} y={50} delay={0.35} />
      <Drop x={43} y={47} delay={0.7} />
    </>
  ),
  thunder: () => (
    <>
      <Clouds dark ty={-10} />
      <Drop x={22} y={46} delay={0} />
      <Drop x={44} y={46} delay={0.5} />
      <Bolt />
    </>
  ),
  snow: () => (
    <>
      <Clouds ty={-8} />
      <Flake x={23} y={50} delay={0} />
      <Flake x={33} y={53} delay={0.85} />
      <Flake x={43} y={50} delay={1.7} />
    </>
  ),
  haze: () => (
    <>
      <g transform="translate(0 -7)">
        <Sun cy={30} s={0.85} />
      </g>
      <Band x1={10} x2={54} y={44} warm />
      <Band x1={16} x2={50} y={51} warm delay={1.2} />
      <Band x1={10} x2={40} y={58} warm delay={2.2} />
    </>
  ),
  mist: () => (
    <>
      <Clouds ty={-10} />
      <Band x1={12} x2={52} y={48} />
      <Band x1={18} x2={48} y={55} delay={1.2} />
    </>
  ),
};

const LABEL: Record<IconName, string> = {
  "clear-day": "Sunny",
  "clear-night": "Clear night",
  "partly-day": "Partly cloudy",
  "partly-night": "Partly cloudy night",
  cloudy: "Cloudy",
  rain: "Rain",
  thunder: "Thunderstorm",
  snow: "Snow",
  haze: "Haze",
  mist: "Mist",
};

interface WeatherIconProps {
  name: IconName;
  className?: string;
  /** Decorative icons sit next to text that already says the condition. */
  decorative?: boolean;
}

export default function WeatherIcon({ name, className, decorative = false }: WeatherIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("block overflow-visible", className)}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : LABEL[name]}
      aria-hidden={decorative || undefined}
    >
      {ART[name]()}
    </svg>
  );
}
