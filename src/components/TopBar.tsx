"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { LuLocateFixed, LuMoon, LuSearch, LuSun, LuSunMoon } from "react-icons/lu";
import { cn } from "@/lib/format";
import type { IconName } from "@/lib/scene";
import type { ThemePref } from "@/lib/useWeatherTheme";
import WeatherIcon from "./icons/WeatherIcon";
import { chipSurface, glassSurface } from "./ui/Glass";

const THEME_UI: Record<ThemePref, { icon: JSX.Element; label: string }> = {
  auto: { icon: <LuSunMoon />, label: "Theme: Auto (follows the weather). Switch to light" },
  light: { icon: <LuSun />, label: "Theme: Light. Switch to dark" },
  dark: { icon: <LuMoon />, label: "Theme: Dark. Switch to auto" },
};

const press = { whileHover: { scale: 1.08 }, whileTap: { scale: 0.92 }, transition: { type: "spring", stiffness: 400, damping: 17 } } as const;

interface TopBarProps {
  icon: IconName;
  locating: boolean;
  themePref: ThemePref;
  onSearch: (city: string) => void;
  onLocate: () => void;
  onCycleTheme: () => void;
}

export default function TopBar({ icon, locating, themePref, onSearch, onLocate, onCycleTheme }: TopBarProps) {
  const [text, setText] = useState("");
  const theme = THEME_UI[themePref];

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const city = text.trim();
    if (city) onSearch(city);
  };

  return (
    <header className="sticky top-0 z-20 mx-auto max-w-[1240px] px-3.5 pb-3 pt-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className={cn("flex items-center gap-1.5 rounded-full py-1.5 pl-3 pr-1.5 sm:gap-3 sm:py-2 sm:pl-4 sm:pr-2", glassSurface)}
      >
        <div className="flex items-center gap-2.5 whitespace-nowrap text-[19px] font-bold tracking-tight">
          <WeatherIcon name={icon} className="h-[34px] w-[34px]" decorative />
          <span className="hidden sm:inline">Weather</span>
        </div>

        <form
          onSubmit={submit}
          role="search"
          className={cn("ml-auto flex min-w-0 max-w-[440px] flex-1 items-center gap-2 rounded-full py-1 pl-3.5 pr-1 sm:pl-4", chipSurface)}
        >
          <LuSearch className="hidden h-[18px] w-[18px] flex-none text-muted sm:block" aria-hidden />
          <input
            type="text"
            size={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search city…"
            aria-label="Search city"
            autoComplete="off"
            className="min-w-0 flex-1 border-0 bg-transparent py-2 text-[15px] outline-none placeholder:text-muted"
          />
          <motion.button
            type="submit"
            aria-label="Search"
            {...press}
            className="grid place-items-center rounded-full bg-accent p-[9px] text-sm font-semibold text-on-accent transition-colors duration-500 sm:px-4 sm:py-2"
          >
            <span className="hidden sm:inline">Search</span>
            <LuSearch className="h-4 w-4 sm:hidden" strokeWidth={2.6} aria-hidden />
          </motion.button>
        </form>

        <motion.button
          type="button"
          onClick={onLocate}
          disabled={locating}
          aria-label="Use my location"
          title="Use my location"
          {...press}
          className={cn("grid h-10 w-10 flex-none place-items-center rounded-full text-xl disabled:opacity-60 sm:h-11 sm:w-11", chipSurface)}
        >
          <motion.span
            className="grid place-items-center"
            animate={locating ? { rotate: 360 } : { rotate: 0 }}
            transition={locating ? { duration: 1.2, repeat: Infinity, ease: "linear" } : { duration: 0.3 }}
          >
            <LuLocateFixed />
          </motion.span>
        </motion.button>

        <motion.button
          type="button"
          onClick={onCycleTheme}
          aria-label={theme.label}
          title={theme.label}
          {...press}
          className={cn("grid h-10 w-10 flex-none place-items-center overflow-hidden rounded-full text-xl sm:h-11 sm:w-11", chipSurface)}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={themePref}
              className="grid place-items-center"
              initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
              transition={{ duration: 0.2 }}
            >
              {theme.icon}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </motion.div>
    </header>
  );
}
