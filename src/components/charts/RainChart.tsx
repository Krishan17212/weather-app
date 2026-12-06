"use client";

import { useReducedMotion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import type { RainPoint } from "@/lib/weather";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import ChartTooltip from "./ChartTooltip";

function RainTip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  const row = payload?.[0]?.payload as RainPoint | undefined;
  if (!active || !row) return null;
  return (
    <ChartTooltip title={row.label}>
      <span>
        <b className="font-semibold text-fg">{row.pop}%</b> chance{row.mm > 0 && ` · ${row.mm} mm`}
      </span>
    </ChartTooltip>
  );
}

const axisTick = { fill: "var(--muted)", fontSize: 12 };

export default function RainChart({ points }: { points: RainPoint[] }) {
  const reduced = useReducedMotion();
  // First step of each new day: an x tick with the day name, and a divider line.
  const dayStarts = points.filter((p, i) => i === 0 || p.dayLabel !== points[i - 1].dayLabel);
  const dayOf = new Map(points.map((p) => [p.dt, p.dayLabel]));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={points} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap="18%">
        <defs>
          <linearGradient id="rainBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#22d3ee" />
            <stop offset="1" stopColor="#0284c7" />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--divider)" />
        <XAxis
          dataKey="dt"
          ticks={dayStarts.map((p) => p.dt)}
          tickFormatter={(dt: number) => dayOf.get(dt) ?? ""}
          tick={axisTick}
          tickLine={false}
          axisLine={false}
          interval={0}
        />
        <YAxis
          domain={[0, 100]}
          ticks={[0, 50, 100]}
          tickFormatter={(v: number) => `${v}%`}
          tick={axisTick}
          tickLine={false}
          axisLine={false}
          width={44}
        />
        {dayStarts.slice(1).map((p) => (
          <ReferenceLine key={p.dt} x={p.dt} stroke="var(--divider)" strokeWidth={1.5} />
        ))}
        <Tooltip content={RainTip} cursor={{ fill: "var(--track)", stroke: "none" }} isAnimationActive={false} />
        <Bar
          dataKey="pop"
          fill="url(#rainBar)"
          radius={[4, 4, 0, 0]}
          isAnimationActive={!reduced}
          animationDuration={900}
          animationEasing="ease-out"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
