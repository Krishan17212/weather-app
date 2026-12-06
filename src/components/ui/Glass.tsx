"use client";

import { motion, type HTMLMotionProps, type Variants } from "motion/react";
import { cn } from "@/lib/format";

/** Cards rise in one after another when the dashboard (re)loads. */
export const reveal: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 260, damping: 24 } },
};

export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

export const glassSurface =
  "border border-card-border bg-card shadow-glass backdrop-blur-[26px] backdrop-saturate-[1.6] transition-[background-color,border-color,box-shadow] duration-500";

export const chipSurface = "border border-chip-border bg-chip transition-[background-color,border-color] duration-500";

export function Glass({ className, ...rest }: HTMLMotionProps<"section">) {
  return (
    <motion.section
      variants={reveal}
      className={cn("relative overflow-hidden rounded-card p-[18px] sm:p-6", glassSurface, className)}
      {...rest}
    />
  );
}

export function CardHeader({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="mb-2.5 flex items-center justify-between">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      <span className="text-[13px] font-medium text-muted">{hint}</span>
    </div>
  );
}
