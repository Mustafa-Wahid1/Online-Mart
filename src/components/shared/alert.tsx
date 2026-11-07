import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva("rounded-lg text-sm", {
  variants: {
    tone: {
      error: "border-l-4 border-destructive bg-danger px-4 py-3 font-semibold text-danger-foreground",
      info: "bg-info px-4 py-2 text-info-foreground",
      warning: "border-l-4 border-warning-foreground bg-warning px-4 py-3 font-semibold text-warning-foreground",
    },
  },
  defaultVariants: { tone: "error" },
});

export interface AlertProps extends React.HTMLAttributes<HTMLParagraphElement>, VariantProps<typeof alertVariants> {
  icon?: React.ReactNode;
}

/** Inline message banner. Pass `role="alert"` for errors that must be announced. */
export function Alert({ tone, icon, className, children, ...p }: AlertProps) {
  return (
    <p className={cn(alertVariants({ tone }), icon && "flex items-center gap-2", className)} {...p}>
      {icon}
      {children}
    </p>
  );
}
