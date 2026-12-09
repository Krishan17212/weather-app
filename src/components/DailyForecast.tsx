"use client";

import { motion } from "motion/react";
import { formatTemp } from "@/lib/format";
import { useUnit } from "@/lib/useUnit";
import type { DaySummary } from "@/lib/weather";
import WeatherIcon from "./icons/WeatherIcon";
import { CardHeader, Glass } from "./ui/Glass";

export default function DailyForecast({ days }: { days: DaySummary[] }) {
  const { unit } = useUnit();
  // One shared scale so the bars compare across days.
  const lo = Math.min(...days.map((d) => d.min));
  const hi = Math.max(...days.map((d) => d.max));
  const pct = (v: number) => ((v - lo) / (hi - lo || 1)) * 100;

  return (
    <Glass aria-label="5-day forecast" className="col-span-12 lg:col-span-5">
      <CardHeader title={`${days.length}-day forecast`} hint="Min / max" />
      <ul>
        {days.map((d, i) => (
          <motion.li
            key={d.key}
            className="grid grid-cols-[minmax(0,104px)_44px_minmax(0,1fr)] items-center gap-2.5 border-t border-divider py-[11px] first:border-t-0"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + i * 0.06, type: "spring", stiffness: 260, damping: 24 }}
          >
            <div className="min-w-0 text-[15px] font-semibold">
              {d.label}
              <small className="block truncate text-xs font-normal capitalize text-muted">{d.description}</small>
            </div>
            <WeatherIcon name={d.icon} className="h-[42px] w-[42px]" />
            <div className="grid grid-cols-[34px_minmax(0,1fr)_34px] items-center gap-2.5 text-[15px] tabular-nums">
              <span className="text-right text-muted">{formatTemp(d.min, unit)}°</span>
              <div className="relative h-1.5 rounded-full bg-track">
                <motion.i
                  className="absolute bottom-0 top-0 rounded-full bg-gradient-to-r from-blue-400 via-yellow-400 to-orange-400"
                  initial={{ left: "50%", right: "50%" }}
                  animate={{ left: `${pct(d.min)}%`, right: `${100 - pct(d.max)}%` }}
                  transition={{ delay: 0.25 + i * 0.06, type: "spring", stiffness: 140, damping: 20 }}
                />
                {d.now !== undefined && (
                  <motion.b
                    className="absolute top-1/2 -ml-[5px] -mt-[5px] h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_0_2px_var(--text)]"
                    initial={{ left: "50%", scale: 0 }}
                    animate={{ left: `${pct(d.now)}%`, scale: 1 }}
                    transition={{ delay: 0.4, type: "spring", stiffness: 200, damping: 18 }}
                  />
                )}
              </div>
              <span className="font-semibold">{formatTemp(d.max, unit)}°</span>
            </div>
          </motion.li>
        ))}
      </ul>
    </Glass>
  );
}
