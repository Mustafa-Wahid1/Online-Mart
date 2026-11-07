"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/**
 * Smooth page enter transition on route change.
 * Header/footer stay fixed; main content fades & slides in.
 */
export function PageTransition({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();

  useEffect(() => {
    // Always start at top after navigation
    if (typeof window === "undefined") return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return (
    <div
      key={pathname}
      className={cn("page-transition page-transition-in", className)}
    >
      {children}
    </div>
  );
}

/**
 * Thin top progress bar that runs on every route change.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const [tick, setTick] = useState(0);
  const [show, setShow] = useState(false);

  useEffect(() => {
    setTick((n) => n + 1);
    setShow(true);
    const hide = window.setTimeout(() => setShow(false), 700);
    return () => window.clearTimeout(hide);
  }, [pathname]);

  if (!show) return null;

  return (
    <div
      key={tick}
      className="nav-progress nav-progress-active"
      aria-hidden
    />
  );
}
