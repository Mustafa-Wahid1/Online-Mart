import * as React from "react";
import { cn } from "@/lib/utils";

/** Small underlined text button, e.g. "Edit", "Remove", "Clear cart". */
export const LinkButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "destructive"; icon?: React.ReactNode }
>(({ tone = "primary", icon, className, children, ...p }, ref) => (
  <button
    ref={ref}
    className={cn(tone === "primary" ? "text-primary underline" : "text-destructive underline", icon && "flex items-center gap-1", className)}
    {...p}
  >
    {icon}
    {children}
  </button>
));
LinkButton.displayName = "LinkButton";
