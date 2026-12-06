"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { SCENE_MODE, type Mode, type Scene } from "./scene";

export type ThemePref = "auto" | "light" | "dark";
export const THEME_PREFS: ThemePref[] = ["auto", "light", "dark"];

/**
 * next-themes stores the user's choice (auto / light / dark).
 * "auto" picks the glass that suits the current sky.
 * The resolved mode is applied as the `dark` class on <html>, along with
 * `data-scene`, which drives the accent colour in globals.css.
 */
export function useWeatherTheme(scene: Scene) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const pref: ThemePref = mounted && THEME_PREFS.includes(theme as ThemePref) ? (theme as ThemePref) : "auto";
  const natural = SCENE_MODE[scene];
  const mode: Mode = pref === "auto" ? natural : pref;

  // Dark mode dims every sky; bright skies get a heavier layer.
  const dim: 0 | 1 | 2 = mode !== "dark" ? 0 : natural === "light" ? 2 : 1;
  // Forced light mode over a dark sky gets a soft white lift.
  const lift = mode === "light" && natural === "dark";

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", mode === "dark");
    root.dataset.scene = scene;
  }, [mode, scene]);

  const cyclePref = () => setTheme(THEME_PREFS[(THEME_PREFS.indexOf(pref) + 1) % THEME_PREFS.length]);

  return { pref, mode, dim, lift, cyclePref };
}
