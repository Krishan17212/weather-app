"use client";

import { useSyncExternalStore } from "react";
import type { Unit } from "./format";

const KEY = "weatherlens-unit";

// One shared unit for the whole page, so the top bar toggle and the cards stay in sync.
let unit: Unit | null = null;
const listeners = new Set<() => void>();

// Saved choice first, then fahrenheit for US locale, celsius for the rest
function readInitial(): Unit {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "c" || saved === "f") return saved;
  } catch {}
  return navigator.language === "en-US" ? "f" : "c";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): Unit {
  if (unit === null) unit = readInitial();
  return unit;
}

function setUnit(next: Unit) {
  unit = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {}
  listeners.forEach((listener) => listener());
}

export function useUnit() {
  const current = useSyncExternalStore(subscribe, getSnapshot, () => "c" as Unit);

  const toggleUnit = () => setUnit(current === "c" ? "f" : "c");

  return { unit: current, setUnit, toggleUnit };
}
