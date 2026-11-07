import * as React from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** When given, the checkbox is wrapped in a <label> with this text. */
  label?: React.ReactNode;
  /** Classes for the wrapping <label> (only used together with `label`). */
  labelClassName?: string;
}

/** Native checkbox with the project's look. Works with react-hook-form `{...register()}`. */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(({ className, label, labelClassName, ...p }, ref) => {
  const input = <input ref={ref} type="checkbox" className={cn("size-4 accent-primary", className)} {...p} />;
  if (label === undefined) return input;
  return (
    <label className={cn("flex items-center gap-2 text-sm", labelClassName)}>
      {input}
      {label}
    </label>
  );
});
Checkbox.displayName = "Checkbox";
