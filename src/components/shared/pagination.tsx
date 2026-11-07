"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (totalPages <= 1) return null;
  const btn = "grid size-10 place-items-center rounded-md border border-border bg-card text-sm font-semibold transition-colors hover:border-primary hover:text-primary disabled:opacity-40 disabled:hover:border-border disabled:hover:text-inherit";
  return (
    <nav aria-label="Pagination" className="mt-6 flex justify-center gap-2">
      <button className={btn} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><ChevronLeft className="size-4" /></button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <button key={n} aria-current={n === page ? "page" : undefined} onClick={() => onChange(n)} className={cn(btn, n === page && "border-primary bg-primary text-primary-foreground hover:text-primary-foreground")}>{n}</button>
      ))}
      <button className={btn} disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Next page"><ChevronRight className="size-4" /></button>
    </nav>
  );
}
