"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/format";

/**
 * WeatherLens mark: a magnifying lens looking at the sky (sun behind a cloud).
 * src/app/icon.svg is the same artwork, used as the favicon.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("block overflow-visible", className)} aria-hidden="true">
      <defs>
        <linearGradient id="wl-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id="wl-handle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="1" stopColor="#3730a3" />
        </linearGradient>
        <radialGradient id="wl-sky" cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#f0f9ff" />
          <stop offset="1" stopColor="#7dd3fc" />
        </radialGradient>
        <radialGradient id="wl-sun" cx=".38" cy=".35" r=".75">
          <stop offset="0" stopColor="#fffbe0" />
          <stop offset=".4" stopColor="#ffd84a" />
          <stop offset="1" stopColor="#ff8a1f" />
        </radialGradient>
        <linearGradient id="wl-cloud" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dbe6f1" />
        </linearGradient>
        <clipPath id="wl-lens">
          <circle cx="27" cy="27" r="18" />
        </clipPath>
      </defs>

      {/* handle */}
      <path d="M41 41L55 55" stroke="url(#wl-handle)" strokeWidth="7.5" strokeLinecap="round" />

      {/* the sky seen through the lens */}
      <circle cx="27" cy="27" r="18" fill="url(#wl-sky)" />
      <g clipPath="url(#wl-lens)">
        <motion.g
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        >
          {Array.from({ length: 8 }, (_, k) => (
            <rect key={k} x="32.4" y="9" width="2.2" height="4" rx="1.1" fill="#ffb020" transform={`rotate(${k * 45} 33.5 20)`} />
          ))}
        </motion.g>
        <circle cx="33.5" cy="20" r="6" fill="url(#wl-sun)" />
        <motion.g animate={{ x: [0, 1.5, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}>
          <path
            d="M13 38h19a6.5 6.5 0 0 0 0-13a8.5 8.5 0 0 0-16-2A7.5 7.5 0 0 0 13 38z"
            fill="url(#wl-cloud)"
            stroke="#94a3b8"
            strokeOpacity=".45"
            strokeWidth=".8"
          />
        </motion.g>
      </g>

      {/* rim + glint */}
      <circle cx="27" cy="27" r="18" fill="none" stroke="url(#wl-ring)" strokeWidth="4.5" />
      <path d="M15.5 21.5a12.5 12.5 0 0 1 6-6.5" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
