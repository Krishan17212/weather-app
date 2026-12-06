"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import CurrentWeather from "@/components/CurrentWeather";
import DailyForecast from "@/components/DailyForecast";
import Highlights from "@/components/Highlights";
import HourlyForecast from "@/components/HourlyForecast";
import RainForecast from "@/components/RainForecast";
import SvgDefs from "@/components/icons/SvgDefs";
import SkyBackground from "@/components/sky/SkyBackground";
import { ErrorState, LoadingState, Notice } from "@/components/StatusViews";
import TopBar from "@/components/TopBar";
import { stagger } from "@/components/ui/Glass";
import { useWeatherTheme } from "@/lib/useWeatherTheme";
import { fetchWeather, WeatherError, type WeatherData, type WeatherQuery } from "@/lib/weather";

const DEFAULT_QUERY: WeatherQuery = { type: "city", city: "Delhi" };

export default function Home() {
  const [query, setQuery] = useState<WeatherQuery>(DEFAULT_QUERY);
  const [lastGood, setLastGood] = useState<WeatherData | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["weather", query],
    queryFn: () => fetchWeather(query),
    // Don't retry an unknown city or a bad key; do retry network blips.
    retry: (count, err) => !(err instanceof WeatherError && (err.status === 404 || err.status === 401)) && count < 2,
  });

  useEffect(() => {
    if (data) {
      setLastGood(data);
      setNotice(null);
    }
  }, [data]);

  useEffect(() => {
    if (error) setNotice(error.message);
  }, [error]);

  // A failed search keeps showing the last place that worked.
  const shown = data ?? lastGood;
  const scene = shown?.scene ?? "cloudy";
  const { pref, dim, lift, cyclePref } = useWeatherTheme(scene);

  const locate = () => {
    if (!navigator.geolocation) {
      setNotice("Your browser doesn't support location.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        setQuery({ type: "coords", lat: Number(coords.latitude.toFixed(3)), lon: Number(coords.longitude.toFixed(3)) });
      },
      (err) => {
        setLocating(false);
        setNotice(err.code === err.PERMISSION_DENIED ? "Location access was blocked. Allow it in your browser to use this." : "Couldn't get your location.");
      },
      { timeout: 10000 },
    );
  };

  return (
    <>
      <SvgDefs />
      <SkyBackground scene={scene} dim={dim} lift={lift} />
      <TopBar
        locating={locating}
        themePref={pref}
        onSearch={(city) => setQuery({ type: "city", city })}
        onSelect={(c) => setQuery({ type: "coords", lat: c.lat, lon: c.lon, label: { city: c.name, country: c.country } })}
        onLocate={locate}
        onCycleTheme={cyclePref}
      />

      <main className="mx-auto max-w-[1240px] px-3.5 pb-16 sm:px-6">
        {shown && <Notice message={notice} onClose={() => setNotice(null)} />}

        {shown ? (
          <motion.div
            // Re-run the entrance animation when a new place loads.
            key={`${shown.city}-${shown.country}`}
            variants={stagger}
            initial="hidden"
            animate="show"
            className="mt-2 grid grid-cols-12 gap-3.5 sm:gap-5"
          >
            <CurrentWeather data={shown} />
            <HourlyForecast hours={shown.hourly} id={`${shown.city}-${shown.updatedLabel}`} />
            <Highlights data={shown} />
            <DailyForecast days={shown.daily} />
            <RainForecast data={shown} />
          </motion.div>
        ) : isPending ? (
          <LoadingState />
        ) : (
          <ErrorState message={error?.message ?? "Something went wrong."} onRetry={() => (query === DEFAULT_QUERY ? refetch() : setQuery(DEFAULT_QUERY))} />
        )}
      </main>
    </>
  );
}
