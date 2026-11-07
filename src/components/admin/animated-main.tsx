"use client";

import type { ReactNode } from "react";
import { PageTransition } from "@/components/shared/page-transition";

/** Admin content with smooth route transitions. */
export function AnimatedMain({ children }: { children: ReactNode }) {
  return <PageTransition className="min-h-0">{children}</PageTransition>;
}
