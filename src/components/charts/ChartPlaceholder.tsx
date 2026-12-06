/** Shown while the lazy-loaded Recharts chunk downloads, at the chart's own height. */
export default function ChartPlaceholder({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`h-full w-full animate-pulse rounded-tile bg-track ${className}`} />;
}
