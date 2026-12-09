"use client";

import { useReducedMotion } from "motion/react";
import { Area, AreaChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";
import { formatTemp } from "@/lib/format";
import { useUnit } from "@/lib/useUnit";
import type { HourPoint } from "@/lib/weather";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import ChartTooltip from "./ChartTooltip";

type Row = HourPoint & { i: number };

function HourTip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  const { unit } = useUnit();
  const row = payload?.[0]?.payload as Row | undefined;
  if (!active || !row) return null;
  return (
    <ChartTooltip title={row.label}>
      <span>
        <b className="font-semibold text-fg">{formatTemp(row.temp, unit)}°</b> · {row.pop}% rain
      </span>
    </ChartTooltip>
  );
}

interface DotArgs {
  cx?: number;
  cy?: number;
  index?: number;
}

function TempDot({ cx, cy, index }: DotArgs) {
  if (cx == null || cy == null) return <g key={`dot-${index}`} />;
  if (index === 0) {
    return (
      <g key={`dot-${index}`}>
        <circle cx={cx} cy={cy} r={13} fill="var(--accent)" opacity={0.25} />
        <circle cx={cx} cy={cy} r={7} fill="var(--accent)" />
      </g>
    );
  }
  return (
    <g key={`dot-${index}`}>
      <circle cx={cx} cy={cy} r={8} className="fill-white/60 dark:fill-black/35" />
      <circle cx={cx} cy={cy} r={5} fill="var(--accent)" />
    </g>
  );
}

export default function HourlyTempChart({ hours }: { hours: HourPoint[] }) {
  const reduced = useReducedMotion();
  const { unit } = useUnit();
  const data: Row[] = hours.map((h, i) => ({ ...h, i }));
  const temps = hours.map((h) => h.temp);
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  const range = max - min || 1;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 26, right: 0, bottom: 4, left: 0 }}>
        <defs>
          <linearGradient id="hourlyArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity={0.3} />
            <stop offset="1" stopColor="var(--accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* Numeric x from -0.5 to n-0.5 puts each point over the middle of its column in the grid below. */}
        <XAxis dataKey="i" type="number" domain={[-0.5, hours.length - 0.5]} hide />
        <YAxis domain={[min - range * 0.45, max + range * 0.1]} hide />
        <Tooltip
          content={HourTip}
          cursor={{ stroke: "var(--divider)", strokeWidth: 1.5 }}
          isAnimationActive={false}
        />
        <Area
          type="monotone"
          dataKey="temp"
          stroke="var(--accent)"
          strokeWidth={2.5}
          strokeLinecap="round"
          fill="url(#hourlyArea)"
          dot={TempDot}
          activeDot={{ r: 7, fill: "var(--accent)", stroke: "var(--card-border)", strokeWidth: 3 }}
          isAnimationActive={!reduced}
          animationDuration={1100}
          animationEasing="ease-in-out"
        >
          <LabelList
            dataKey="temp"
            position="top"
            offset={14}
            formatter={(v) => `${formatTemp(Number(v), unit)}°`}
            fill="var(--text)"
            fontSize={13}
            fontWeight={600}
            className="tabular-nums"
          />
        </Area>
      </AreaChart>
    </ResponsiveContainer>
  );
}
