import * as React from "react";
import { cn } from "@/lib/utils";

/** Native radio input with the project's look. Works with react-hook-form `{...register()}`. */
export const Radio = React.forwardRef<HTMLInputElement, Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">>(({ className, ...p }, ref) => (
  <input ref={ref} type="radio" className={cn("mt-1 size-4 accent-primary", className)} {...p} />
));
Radio.displayName = "Radio";
