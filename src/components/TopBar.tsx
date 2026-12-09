"use client";

import { AnimatePresence, motion } from "motion/react";
import { LuLocateFixed, LuMoon, LuSun, LuSunMoon } from "react-icons/lu";
import { cn } from "@/lib/format";
import { useUnit } from "@/lib/useUnit";
import type { ThemePref } from "@/lib/useWeatherTheme";
import type { CitySuggestion } from "@/lib/weather";
import CitySearch from "./CitySearch";
import Logo from "./icons/Logo";
import { chipSurface, glassSurface } from "./ui/Glass";

const THEME_UI: Record<ThemePref, { icon: JSX.Element; label: string }> = {
  auto: { icon: <LuSunMoon />, label: "Theme: Auto (follows the weather). Switch to light" },
  light: { icon: <LuSun />, label: "Theme: Light. Switch to dark" },
  dark: { icon: <LuMoon />, label: "Theme: Dark. Switch to auto" },
};

const press = { whileHover: { scale: 1.08 }, whileTap: { scale: 0.92 }, transition: { type: "spring", stiffness: 400, damping: 17 } } as const;

interface TopBarProps {
  locating: boolean;
  themePref: ThemePref;
  onSearch: (city: string) => void;
  onSelect: (city: CitySuggestion) => void;
  onLocate: () => void;
  onCycleTheme: () => void;
}

export default function TopBar({ locating, themePref, onSearch, onSelect, onLocate, onCycleTheme }: TopBarProps) {
  const theme = THEME_UI[themePref];
  const { unit, toggleUnit } = useUnit();

  return (
    <header className="sticky top-0 z-20 mx-auto max-w-[1240px] px-3.5 pb-3 pt-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className={cn("flex items-center gap-1.5 rounded-full py-1.5 pl-3 pr-1.5 sm:gap-3 sm:py-2 sm:pl-4 sm:pr-2", glassSurface)}
      >
        <div className="flex items-center gap-2.5 whitespace-nowrap text-[19px] font-bold tracking-tight">
          <Logo className="h-[34px] w-[34px]" />
          <span className="hidden sm:inline">
            Weather<span className="text-accent transition-colors duration-500">Lens</span>
          </span>
        </div>

        <CitySearch onSearch={onSearch} onSelect={onSelect} />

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
          onClick={toggleUnit}
          aria-label={unit === "c" ? "Units: Celsius. Switch to Fahrenheit" : "Units: Fahrenheit. Switch to Celsius"}
          title={unit === "c" ? "Switch to °F" : "Switch to °C"}
          {...press}
          className={cn("grid h-10 w-10 flex-none place-items-center rounded-full text-sm font-bold sm:h-11 sm:w-11", chipSurface)}
        >
          °{unit.toUpperCase()}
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
