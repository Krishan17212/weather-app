"use client";

import { motion } from "motion/react";
import { cn, formatTemp } from "@/lib/format";
import type { HourPoint } from "@/lib/weather";
import WeatherIcon from "./icons/WeatherIcon";
import { CardHeader, Glass, chipSurface } from "./ui/Glass";

/** Smooth Catmull-Rom curve through the points, as cubic Béziers. */
function smoothPath(pts: { x: number; y: number }[]) {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C ${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6}, ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export default function HourlyForecast({ hours, id }: { hours: HourPoint[]; id: string }) {
  const temps = hours.map((h) => h.temp);
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const pts = hours.map((h, i) => ({
    x: ((i + 0.5) / hours.length) * 100,
    y: 85 - ((h.temp - min) / (max - min || 1)) * 60,
    temp: h.temp,
  }));
  const line = smoothPath(pts);
  const area = `${line} L ${pts[pts.length - 1].x} 100 L ${pts[0].x} 100 Z`;

  return (
    <Glass aria-label="Hourly forecast" className="col-span-12 flex flex-col lg:col-span-7">
      <CardHeader title="Next 24 hours" hint="Every 3 hours" />
      <div className="flex flex-1 flex-col">
        {/* key: redraw the curve whenever a new place loads */}
        <div key={id} className="relative mb-2.5 mt-[18px] min-h-[90px] flex-1">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--accent)" stopOpacity=".3" />
                <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path d={area} fill="url(#gArea)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.6 }} />
            <motion.path
              d={line}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              initial={{ pathLength: 0, pathSpacing: 1 }}
              animate={{ pathLength: 1, pathSpacing: 1 }}
              transition={{ duration: 1.1, ease: "easeInOut" }}
            />
          </svg>
          {pts.map((p, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 + i * 0.1, type: "spring", stiffness: 400, damping: 18 }}
            >
              <span
                className={cn(
                  "absolute rounded-full bg-accent",
                  i === 0
                    ? "-ml-[7px] -mt-[7px] h-3.5 w-3.5 shadow-[0_0_0_6px_color-mix(in_srgb,var(--accent)_25%,transparent)]"
                    : "-ml-[5px] -mt-[5px] h-2.5 w-2.5 shadow-[0_0_0_3px_rgba(255,255,255,.6)] dark:shadow-[0_0_0_3px_rgba(0,0,0,.35)]",
                )}
              />
              <span className="absolute -translate-x-1/2 -translate-y-[160%] whitespace-nowrap text-[13px] font-semibold tabular-nums">
                {formatTemp(p.temp)}°
              </span>
            </motion.div>
          ))}
        </div>
        <div className="grid gap-0.5 sm:gap-1.5" style={{ gridTemplateColumns: `repeat(${hours.length}, minmax(0, 1fr))` }}>
          {hours.map((h, i) => (
            <div
              key={h.dt}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-tile py-2.5 text-[11px] font-medium sm:text-xs",
                i === 0 ? cn("font-bold text-fg", chipSurface) : "border border-transparent text-muted",
              )}
            >
              <span className="whitespace-nowrap">{h.label}</span>
              <WeatherIcon name={h.icon} className="h-8 w-8 sm:h-10 sm:w-10" />
            </div>
          ))}
        </div>
      </div>
    </Glass>
  );
}
