"use client";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QtyStepper({ value, max, onChange, disabled, label, className }: { value: number; max: number; onChange: (n: number) => void; disabled?: boolean; label: string; className?: string }) {
  const b = "grid size-10 place-items-center bg-muted transition-colors hover:bg-soft disabled:opacity-40 disabled:hover:bg-muted";
  return (
    <div className={cn("inline-flex items-center overflow-hidden rounded-md border border-border", className)} role="group" aria-label={`${label} quantity`}>
      <button type="button" className={b} disabled={disabled || value <= 0} onClick={() => onChange(value - 1)} aria-label={`Decrease ${label}`}><Minus className="size-4" /></button>
      <output className="grid w-12 place-items-center text-sm font-bold" aria-live="polite">{value}</output>
      <button type="button" className={b} disabled={disabled || value >= max} onClick={() => onChange(value + 1)} aria-label={`Increase ${label}`}><Plus className="size-4" /></button>
    </div>
  );
}
