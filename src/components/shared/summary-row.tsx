import { cn } from "@/lib/utils";
import { money } from "@/lib/utils";

/** One "label ........ value" line of an order/cart summary. */
export function SummaryRow({ label, value, strong, accent, className }: { label: React.ReactNode; value: React.ReactNode; strong?: boolean; accent?: boolean; className?: string }) {
  return (
    <div className={cn("flex justify-between", strong ? "border-t border-border pt-3 text-lg" : "text-sm", className)}>
      {strong ? <b>{label}</b> : <span>{label}</span>}
      <b className={cn(accent && "text-primary")}>{value}</b>
    </div>
  );
}

/** Subtotal / Shipping / Total block. Amounts are integer cents, except `shipping` which defaults to free. */
export function OrderTotals({ subtotal, shipping = 0, total, itemCount }: { subtotal: number; shipping?: number; total: number; itemCount?: number }) {
  return (
    <>
      <SummaryRow label={itemCount === undefined ? "Subtotal" : `Subtotal (${itemCount} item${itemCount > 1 ? "s" : ""})`} value={money(subtotal)} />
      <SummaryRow label="Shipping" value={money(shipping)} />
      <SummaryRow label="Total" value={money(total)} strong accent />
    </>
  );
}
