import type { ReactNode } from "react";
import { cn } from "@/lib/format";
import { glassSurface } from "../ui/Glass";

/** Glass tooltip card used by every Recharts chart. */
export default function ChartTooltip({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-tile px-3 py-2 text-[13px] tabular-nums", glassSurface)}>
      <div className="font-semibold text-fg">{title}</div>
      <div className="mt-0.5 flex flex-col gap-0.5 text-muted">{children}</div>
    </div>
  );
}
