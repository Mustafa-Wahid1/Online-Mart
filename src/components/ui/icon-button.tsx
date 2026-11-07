import * as React from "react";
import { Button, type ButtonProps } from "@/components/ui/button";

/** Square button for a single icon. `aria-label` is required. */
export const IconButton = React.forwardRef<HTMLButtonElement, Omit<ButtonProps, "size" | "asChild"> & { "aria-label": string }>(({ variant = "ghost", type = "button", ...p }, ref) => (
  <Button ref={ref} type={type} variant={variant} size="icon" {...p} />
));
IconButton.displayName = "IconButton";
