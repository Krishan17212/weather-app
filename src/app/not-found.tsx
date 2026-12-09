"use client";

import Link from "next/link";
import { LuCloudOff } from "react-icons/lu";
import { cn } from "@/lib/format";
import { glassSurface } from "@/components/ui/Glass";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[1240px] px-3.5 sm:px-6">
      <div className={cn("mx-auto mt-[12vh] flex max-w-md flex-col items-center gap-4 rounded-card p-8 text-center", glassSurface)}>
        <LuCloudOff className="h-12 w-12 text-muted" aria-hidden />
        <p className="text-lg font-semibold">This page doesn&apos;t exist.</p>
        <Link href="/" className="inline-flex items-center rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent">
          Back to the weather
        </Link>
      </div>
    </main>
  );
}
