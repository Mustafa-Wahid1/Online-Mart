"use client";
import { useEffect, useState } from "react";
import { mmss } from "@/lib/utils";

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
export function Countdown({ deadline, className }: { deadline: string; className?: string }) {
  const left = new Date(deadline).getTime() - useNow();
  return <span className={className} aria-live="off">{mmss(left)}</span>;
}
