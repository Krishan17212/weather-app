"use client";

import dynamic from "next/dynamic";
import { LuUmbrella } from "react-icons/lu";
import type { WeatherData } from "@/lib/weather";
import ChartPlaceholder from "./charts/ChartPlaceholder";
import { CardHeader, Glass } from "./ui/Glass";

// Recharts loads in its own chunk after the page appears.
const RainChart = dynamic(() => import("./charts/RainChart"), { ssr: false, loading: () => <ChartPlaceholder /> });

export default function RainForecast({ data }: { data: WeatherData }) {
  const { rain, nextRain } = data;
  const anyRain = rain.some((r) => r.pop > 0);

  return (
    <Glass aria-label="Chance of rain" className="col-span-12">
      <CardHeader title="Chance of rain" hint={`Next ${new Set(rain.map((r) => r.dayLabel)).size} days`} />
      <p className="flex items-center gap-2 text-sm text-muted">
        <LuUmbrella className="h-4 w-4 flex-none text-accent" aria-hidden />
        {nextRain ? (
          <span>
            Next rain: <b className="font-semibold text-fg">{nextRain.label}</b> · {nextRain.pop}%
          </span>
        ) : (
          <span>No rain expected in the next few days</span>
        )}
      </p>
      {anyRain && (
        <div className="mt-4 h-[180px]">
          <RainChart points={rain} />
        </div>
      )}
    </Glass>
  );
}
