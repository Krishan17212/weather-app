"use client";

import { useSyncExternalStore } from "react";
import type { Unit } from "./format";

// One shared unit for the whole page, so the top bar toggle and the cards stay in sync.
let unit: Unit = "c";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setUnit(next: Unit) {
  unit = next;
  listeners.forEach((listener) => listener());
}

export function useUnit() {
  const current = useSyncExternalStore(
    subscribe,
    () => unit,
    () => "c" as Unit,
  );

  const toggleUnit = () => setUnit(current === "c" ? "f" : "c");

  return { unit: current, setUnit, toggleUnit };
}
