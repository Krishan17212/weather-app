"use client";

import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import { LuCloudOff, LuRefreshCw, LuX } from "react-icons/lu";
import { cn } from "@/lib/format";
import loadingAnimation from "@/assets/loadingUi.json";
import { chipSurface, glassSurface } from "./ui/Glass";

// lottie-react touches `document`, so it only loads in the browser.
const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

export function LoadingState() {
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("mx-auto mt-[12vh] flex max-w-sm flex-col items-center rounded-card px-6 pb-8 pt-4", glassSurface)}
    >
      <Lottie animationData={loadingAnimation} loop className="w-[260px]" />
      <p className="font-medium text-muted">Loading the weather…</p>
    </motion.div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("mx-auto mt-[12vh] flex max-w-md flex-col items-center gap-4 rounded-card p-8 text-center", glassSurface)}
    >
      <LuCloudOff className="h-12 w-12 text-muted" aria-hidden />
      <p className="text-lg font-semibold">{message}</p>
      <motion.button
        type="button"
        onClick={onRetry}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent"
      >
        <LuRefreshCw aria-hidden /> Try again
      </motion.button>
    </motion.div>
  );
}

/** A small banner above the dashboard for a failed search or blocked location. */
export function Notice({ message, onClose }: { message: string | null; onClose: () => void }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: -10, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -10, height: 0 }}
          className="overflow-hidden"
        >
          <div className={cn("mb-3 flex items-center gap-3 rounded-tile py-2.5 pl-4 pr-2 text-sm font-medium", glassSurface)}>
            <span className="h-2 w-2 flex-none rounded-full bg-accent" aria-hidden />
            <span className="flex-1">{message}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss"
              className={cn("grid h-8 w-8 flex-none place-items-center rounded-full", chipSurface)}
            >
              <LuX aria-hidden />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
