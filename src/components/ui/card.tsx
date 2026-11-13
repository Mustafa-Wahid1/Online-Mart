import { cn } from "@/lib/utils";

export const Card = ({ as: Comp = "div", className, ...p }: React.HTMLAttributes<HTMLElement> & { as?: React.ElementType; noValidate?: boolean }) => <Comp className={cn("rounded-2xl border border-border bg-card p-5 text-foreground", className)} {...p} />;
export const CardTitle = ({ className, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => <h3 className={cn("text-base font-bold", className)} {...p} />;
