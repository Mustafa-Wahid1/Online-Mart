import * as React from "react";
import { cn } from "@/lib/utils";

const chip = "rounded-full border-2 text-sm font-semibold transition-colors hover:border-primary";
const chipOn = "border-primary bg-primary text-primary-foreground";
const chipOff = "border-border";

/** Pill-shaped option for radio inputs (put a `sr-only` Radio inside as a child). */
export function ChoiceChip({ selected, className, ...p }: { selected?: boolean } & React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("cursor-pointer px-5 py-2.5", chip, selected ? chipOn : chipOff, className)} {...p} />;
}

/** Filter tabs shown as pills. `items` is a list of `[value, label]` pairs. */
export function PillTabs<T extends string>({ items, value, onChange, label, className }: { items: readonly (readonly [T, React.ReactNode])[]; value: T; onChange: (v: T) => void; label: string; className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)} role="tablist" aria-label={label}>
      {items.map(([v, l]) => (
        <button key={v} role="tab" aria-selected={value === v} onClick={() => onChange(v)} className={cn("px-5 py-2", chip, value === v ? chipOn : chipOff)}>
          {l}
        </button>
      ))}
    </div>
  );
}
