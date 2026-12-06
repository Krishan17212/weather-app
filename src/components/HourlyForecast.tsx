"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/format";
import type { HourPoint } from "@/lib/weather";
import ChartPlaceholder from "./charts/ChartPlaceholder";
import WeatherIcon from "./icons/WeatherIcon";
import { CardHeader, Glass, chipSurface } from "./ui/Glass";

// Recharts loads in its own chunk after the page appears.
const HourlyTempChart = dynamic(() => import("./charts/HourlyTempChart"), {
  ssr: false,
  loading: () => <ChartPlaceholder />,
});

export default function HourlyForecast({ hours, id }: { hours: HourPoint[]; id: string }) {
  return (
    <Glass aria-label="Hourly forecast" className="col-span-12 flex flex-col lg:col-span-7">
      <CardHeader title="Next 24 hours" hint="Every 3 hours" />
      <div className="flex flex-1 flex-col">
        {/* key: redraw the curve whenever a new place loads */}
        <div key={id} className="relative mb-2.5 mt-2 min-h-[130px] flex-1">
          <div className="absolute inset-0">
            <HourlyTempChart hours={hours} />
          </div>
        </div>
        <div className="grid gap-0.5 sm:gap-1.5" style={{ gridTemplateColumns: `repeat(${hours.length}, minmax(0, 1fr))` }}>
          {hours.map((h, i) => (
            <div
              key={h.dt}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-tile py-2.5 text-[11px] font-medium sm:text-xs",
                i === 0 ? cn("font-bold text-fg", chipSurface) : "border border-transparent text-muted",
              )}
            >
              <span className="whitespace-nowrap">{h.label}</span>
              <WeatherIcon name={h.icon} className="h-8 w-8 sm:h-10 sm:w-10" />
            </div>
          ))}
        </div>
      </div>
    </Glass>
  );
}
