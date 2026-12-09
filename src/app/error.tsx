"use client";

import { ErrorState } from "@/components/StatusViews";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-[1240px] px-3.5 sm:px-6">
      <ErrorState message="Something went wrong on our side." onRetry={reset} />
    </main>
  );
}
