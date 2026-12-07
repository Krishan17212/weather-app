import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);

export type Unit = "c" | "f";

export function cToF(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function fToC(fahrenheit: number): number {
  return ((fahrenheit - 32) * 5) / 9;
}

/** API temps are always celsius, this converts them for the picked unit. */
export function toUnit(celsius: number, unit: Unit): number {
  return unit === "f" ? cToF(celsius) : celsius;
}

/** Rounded temperature with a real minus sign (U+2212), e.g. "−3". */
export function formatTemp(celsius: number, unit: Unit = "c"): string {
  const n = Math.round(toUnit(celsius, unit));
  return String(n === 0 ? 0 : n).replace("-", "−");
}

/** A unix time shown in the searched city's own timezone, not the browser's. */
export function cityTime(unix: number, tzOffsetSeconds: number) {
  return dayjs.unix(unix + tzOffsetSeconds).utc();
}

export function msToKmh(speed: number): number {
  return Math.round(speed * 3.6);
}

export function metersToKm(meters: number): number {
  return Math.round(meters / 1000);
}

export function compassDirection(deg: number): string {
  return ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(deg / 45) % 8];
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds / 60));
  return `${Math.floor(total / 60)}h ${total % 60}m`;
}

export function clamp(v: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, v));
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
