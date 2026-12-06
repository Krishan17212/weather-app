import axios, { isAxiosError } from "axios";
import { cityTime, metersToKm, msToKmh } from "./format";
import { iconFromCode, sceneFromCode, type IconName, type Scene } from "./scene";

/* ------------------------------------------------------------------ */
/* OpenWeatherMap response shapes (only the fields the app reads)      */
/* ------------------------------------------------------------------ */

interface OwmCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

interface CurrentResponse {
  dt: number;
  name: string;
  timezone: number;
  visibility?: number;
  weather: OwmCondition[];
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  wind: { speed: number; deg: number };
  sys: { country?: string; sunrise: number; sunset: number };
}

interface ForecastItem {
  dt: number;
  main: { temp: number; temp_min: number; temp_max: number };
  weather: OwmCondition[];
  /** Probability of precipitation, 0–1 */
  pop?: number;
  rain?: { "3h"?: number };
  snow?: { "3h"?: number };
}

interface ForecastResponse {
  list: ForecastItem[];
  city: { name: string; country: string; timezone: number };
}

/* ------------------------------------------------------------------ */
/* What the UI works with                                              */
/* ------------------------------------------------------------------ */

export type WeatherQuery =
  | { type: "city"; city: string }
  /** `label` keeps the name the user picked; reverse lookups by coordinates can return a nearby district instead. */
  | { type: "coords"; lat: number; lon: number; label?: { city: string; country: string } };

export interface CitySuggestion {
  name: string;
  state?: string;
  country: string;
  lat: number;
  lon: number;
}

export interface HourPoint {
  dt: number;
  label: string;
  temp: number;
  icon: IconName;
  /** Chance of rain, 0–100 */
  pop: number;
}

export interface RainPoint {
  dt: number;
  /** e.g. "Tue 3 PM" */
  label: string;
  /** e.g. "Tue" */
  dayLabel: string;
  /** Chance of rain, 0–100 */
  pop: number;
  /** Rain + snow over the 3 hours, mm */
  mm: number;
}

export interface DaySummary {
  key: string;
  label: string;
  description: string;
  icon: IconName;
  min: number;
  max: number;
  /** Current temperature, only set for today. */
  now?: number;
}

export interface WeatherData {
  city: string;
  country: string;
  scene: Scene;
  dateLabel: string;
  updatedLabel: string;
  current: {
    temp: number;
    feelsLike: number;
    description: string;
    icon: IconName;
    humidity: number;
    pressure: number;
    visibilityKm: number;
    windKmh: number;
    windDeg: number;
  };
  sun: { rise: number; set: number; riseLabel: string; setLabel: string };
  today: { min: number; max: number };
  hourly: HourPoint[];
  daily: DaySummary[];
  rain: RainPoint[];
  /** First step with at least a 30% chance of rain, if any. */
  nextRain: RainPoint | null;
}

export class WeatherError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "WeatherError";
  }
}

const API = "https://api.openweathermap.org/data/2.5";

function params(query: WeatherQuery) {
  const base = { appid: process.env.NEXT_PUBLIC_WEATHER_API_KEY, units: "metric" };
  return query.type === "city" ? { ...base, q: query.city } : { ...base, lat: query.lat, lon: query.lon };
}

export async function fetchWeather(query: WeatherQuery): Promise<WeatherData> {
  try {
    const [current, forecast] = await Promise.all([
      axios.get<CurrentResponse>(`${API}/weather`, { params: params(query) }),
      axios.get<ForecastResponse>(`${API}/forecast`, { params: params(query) }),
    ]);
    const data = toWeatherData(current.data, forecast.data);
    return query.type === "coords" && query.label ? { ...data, ...query.label } : data;
  } catch (err) {
    if (isAxiosError(err)) {
      const status = err.response?.status;
      if (status === 404) {
        const name = query.type === "city" ? `“${query.city}”` : "that location";
        throw new WeatherError(`Couldn't find ${name}. Check the spelling and try again.`, 404);
      }
      if (status === 401) {
        throw new WeatherError("The OpenWeatherMap API key is missing or invalid.", 401);
      }
      throw new WeatherError("Couldn't load the weather. Check your connection and try again.", status);
    }
    throw err;
  }
}

function toWeatherData(cur: CurrentResponse, fc: ForecastResponse): WeatherData {
  const tz = cur.timezone;
  const code = cur.weather[0]?.icon ?? "03d";
  const nowIcon = iconFromCode(code);

  // Next 24h: the current reading, then the next seven 3-hour steps.
  const popOf = (item?: ForecastItem) => Math.round((item?.pop ?? 0) * 100);
  const future = fc.list.filter((item) => item.dt > cur.dt);
  const upcoming = future.slice(0, 7);
  const hourly: HourPoint[] = [
    { dt: cur.dt, label: "Now", temp: cur.main.temp, icon: nowIcon, pop: popOf(future[0]) },
    ...upcoming.map((item) => ({
      dt: item.dt,
      label: cityTime(item.dt, tz).format("h A"),
      temp: item.main.temp,
      icon: iconFromCode(item.weather[0]?.icon ?? "03d"),
      pop: popOf(item),
    })),
  ];

  const rain: RainPoint[] = fc.list.map((item) => ({
    dt: item.dt,
    label: cityTime(item.dt, tz).format("ddd h A"),
    dayLabel: cityTime(item.dt, tz).format("ddd"),
    pop: popOf(item),
    mm: Math.round(((item.rain?.["3h"] ?? 0) + (item.snow?.["3h"] ?? 0)) * 10) / 10,
  }));

  // Group 3-hour steps by the city's local date.
  const todayKey = cityTime(cur.dt, tz).format("YYYY-MM-DD");
  const groups = new Map<string, ForecastItem[]>();
  for (const item of fc.list) {
    const key = cityTime(item.dt, tz).format("YYYY-MM-DD");
    if (key < todayKey) continue;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  if (!groups.has(todayKey)) groups.set(todayKey, []);

  const daily: DaySummary[] = [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, 5)
    .map(([key, items]) => {
      const isToday = key === todayKey;
      const temps = items.flatMap((i) => [i.main.temp_min, i.main.temp_max]);
      if (isToday) temps.push(cur.main.temp);
      // The step closest to early afternoon describes the day best.
      const midday = items.reduce<ForecastItem | undefined>((best, item) => {
        const dist = Math.abs(cityTime(item.dt, tz).hour() - 13);
        return !best || dist < Math.abs(cityTime(best.dt, tz).hour() - 13) ? item : best;
      }, undefined);
      return {
        key,
        label: isToday ? "Today" : cityTime(items[0].dt, tz).format("ddd"),
        description: isToday ? cur.weather[0]?.description ?? "" : midday?.weather[0]?.description ?? "",
        icon: isToday ? nowIcon : iconFromCode(midday?.weather[0]?.icon ?? "03d"),
        min: Math.min(...temps),
        max: Math.max(...temps),
        now: isToday ? cur.main.temp : undefined,
      };
    });

  return {
    city: cur.name || fc.city.name,
    country: cur.sys.country ?? fc.city.country ?? "",
    scene: sceneFromCode(code),
    dateLabel: cityTime(cur.dt, tz).format("dddd, D MMMM"),
    updatedLabel: cityTime(cur.dt, tz).format("h:mm A"),
    current: {
      temp: cur.main.temp,
      feelsLike: cur.main.feels_like,
      description: cur.weather[0]?.description ?? "",
      icon: nowIcon,
      humidity: cur.main.humidity,
      pressure: cur.main.pressure,
      visibilityKm: metersToKm(cur.visibility ?? 10000),
      windKmh: msToKmh(cur.wind.speed),
      windDeg: cur.wind.deg ?? 0,
    },
    sun: {
      rise: cur.sys.sunrise,
      set: cur.sys.sunset,
      riseLabel: cityTime(cur.sys.sunrise, tz).format("h:mm A"),
      setLabel: cityTime(cur.sys.sunset, tz).format("h:mm A"),
    },
    today: { min: daily[0].min, max: daily[0].max },
    hourly,
    daily,
    rain,
    nextRain: rain.find((r) => r.dt > cur.dt && r.pop >= 30) ?? null,
  };
}

interface GeoResult {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

/** City suggestions from OpenWeather's geocoding API (max 5, duplicates removed). */
export async function searchCities(q: string, signal?: AbortSignal): Promise<CitySuggestion[]> {
  const { data } = await axios.get<GeoResult[]>("https://api.openweathermap.org/geo/1.0/direct", {
    params: { q, limit: 5, appid: process.env.NEXT_PUBLIC_WEATHER_API_KEY },
    signal,
  });
  const seen = new Set<string>();
  return data
    .filter((c) => {
      const key = `${c.name}|${c.state ?? ""}|${c.country}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map(({ name, state, country, lat, lon }) => ({ name, state, country, lat, lon }));
}
