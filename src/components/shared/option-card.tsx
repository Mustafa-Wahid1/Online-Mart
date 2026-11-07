import * as React from "react";
import { cn } from "@/lib/utils";

const base = "rounded-xl border-2 p-4 transition-colors hover:border-primary";
const on = "border-primary bg-soft/60";
const off = "border-border";

type Common = { selected?: boolean };
type AsButton = Common & { as: "button" } & React.ButtonHTMLAttributes<HTMLButtonElement>;
type AsLabel = Common & { as?: "label" } & React.LabelHTMLAttributes<HTMLLabelElement>;

/**
 * Selectable card.
 * - `as="label"` (default): wraps a Radio, e.g. an address choice.
 * - `as="button"`: a toggle button, e.g. delivery / pickup (adds `aria-pressed`).
 */
export function OptionCard(props: AsButton | AsLabel) {
  if (props.as === "button") {
    const { as: _as, selected, className, ...p } = props;
    return (
      <button
        type="button"
        aria-pressed={selected}
        className={cn(base, "flex items-center gap-4 text-left transition-all", selected ? `${on} ring-4 ring-ring/20` : off, className)}
        {...p}
      />
    );
  }
  const { as: _as, selected, className, ...p } = props;
  return <label className={cn(base, "flex cursor-pointer items-start gap-3", selected ? on : off, className)} {...p} />;
}
