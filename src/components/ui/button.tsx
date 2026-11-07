import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 active:translate-y-px",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover hover:shadow-md",
        outline: "border border-primary bg-transparent text-primary hover:bg-primary hover:text-primary-foreground",
        secondary: "bg-muted text-foreground hover:bg-soft",
        destructive: "border border-destructive bg-transparent text-destructive hover:bg-destructive hover:text-background",
        ghost: "hover:bg-muted",
      },
      size: { default: "h-11 px-6", sm: "h-9 px-4 text-xs", lg: "h-12 px-8", icon: "size-10" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Disables the button and (when `loadingText` is set) swaps its label. Ignored with `asChild`. */
  loading?: boolean;
  loadingText?: React.ReactNode;
}
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild, loading, loadingText, children, disabled, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  if (asChild) return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} disabled={disabled} {...props}>{children}</Comp>;
  return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} disabled={disabled || loading} {...props}>{loading && loadingText !== undefined ? loadingText : children}</Comp>;
});
Button.displayName = "Button";
