"use client";

import { AnimatePresence, motion } from "motion/react";
import { LuMapPin } from "react-icons/lu";
import { cn, formatTemp } from "@/lib/format";
import { useUnit } from "@/lib/useUnit";
import type { WeatherData } from "@/lib/weather";
import WeatherIcon from "./icons/WeatherIcon";
import { Glass, chipSurface } from "./ui/Glass";

const swap = {
  initial: { opacity: 0.2, y: 6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -6, scale: 0.98 },
  transition: { type: "spring", stiffness: 300, damping: 22 },
} as const;

export default function CurrentWeather({ data }: { data: WeatherData }) {
  const { current, today } = data;
  const { unit } = useUnit();
  const pill = cn("inline-flex gap-1.5 rounded-full px-3 py-[7px] text-[13px] tabular-nums", chipSurface);

  return (
    <Glass aria-label="Current weather" className="col-span-12 flex flex-col justify-between lg:col-span-5 lg:min-h-[360px]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="flex items-center gap-1.5 text-[22px] font-semibold tracking-tight">
            <LuMapPin className="h-5 w-5 flex-none text-accent" aria-hidden />
            <span className="truncate">
              {data.city}
              {data.country && <span className="font-normal text-muted">, {data.country}</span>}
            </span>
          </h1>
          <p className="mt-1 text-sm text-muted">{data.dateLabel}</p>
        </div>
        <span className={cn("whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs tabular-nums text-muted", chipSurface)}>
          Updated {data.updatedLabel}
        </span>
      </div>

      <div className="my-2.5 flex items-center justify-between gap-2">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={`${data.city}-${unit}-${Math.round(current.temp)}`}
            {...swap}
            className="text-[clamp(84px,10vw,130px)] font-light leading-[.9] tracking-[-0.06em] tabular-nums"
          >
            {formatTemp(current.temp, unit)}
            <sup className="relative top-[.12em] align-top text-[.45em]">°</sup>
          </motion.div>
        </AnimatePresence>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={current.icon} {...swap}>
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="drop-shadow-[0_18px_28px_rgba(0,0,0,.18)]"
            >
              <WeatherIcon name={current.icon} className="h-auto w-[clamp(130px,15vw,184px)]" />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div>
        <p className="text-[21px] font-semibold capitalize tracking-tight">{current.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className={pill}>
            <span className="text-muted">Feels like</span> <b className="font-semibold">{formatTemp(current.feelsLike, unit)}°</b>
          </span>
          <span className={pill}>
            <span className="text-muted">H</span> <b className="font-semibold">{formatTemp(today.max, unit)}°</b>
            <span className="text-muted">L</span> <b className="font-semibold">{formatTemp(today.min, unit)}°</b>
          </span>
        </div>
      </div>
    </Glass>
  );
}
