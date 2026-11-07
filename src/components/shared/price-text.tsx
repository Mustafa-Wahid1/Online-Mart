import { cn, money } from "@/lib/utils";

/** "$1.50 /kg" — price in integer cents plus a muted unit. */
export function PriceText({ price, unit, className, unitClassName }: { price: number; unit?: string; className?: string; unitClassName?: string }) {
  return (
    <span className={className}>
      {money(price)}
      {unit && <> <span className={cn("text-xs font-normal text-muted-foreground", unitClassName)}>/{unit}</span></>}
    </span>
  );
}
