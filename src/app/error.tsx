"use client";
import { ErrorState } from "@/components/shared/states";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-5 py-20">
      <ErrorState error={error} onRetry={reset} />
    </div>
  );
}
