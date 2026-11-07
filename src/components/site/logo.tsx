import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 leading-none", light ? "text-white" : "text-primary", className)} aria-label="OnlineMart home">
      <svg viewBox="0 0 100 100" className="size-8" fill="currentColor" aria-hidden><path d="M10 90C10 40 40 10 90 10c0 50-30 80-80 80z" /></svg>
      <span className="text-2xl font-bold">OnlineMart<small className={cn("mt-1 block text-[9px] font-semibold tracking-[0.22em]", light ? "text-white/70" : "text-muted-foreground")}>FRESH &amp; ORGANIC</small></span>
    </Link>
  );
}
