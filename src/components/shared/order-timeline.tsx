import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Order } from "@/types";

const INDEX = { PENDING: 0, CONFIRMED: 1, PROCESSING: 2, READY_FOR_PICKUP: 3, READY_FOR_DELIVERY: 3, DELIVERED: 4 } as const;

export function OrderTimeline({ order }: { order: Pick<Order, "status" | "type"> }) {
  const cur = INDEX[order.status as keyof typeof INDEX];
  if (cur === undefined) return null;
  const labels = ["Placed", "Confirmed", "Processing", order.type === "PICKUP" ? "Ready for pickup" : "Ready for delivery", "Delivered"];
  return (
    <ol className="flex flex-col gap-4 sm:flex-row sm:gap-0" aria-label="Order progress">
      {labels.map((l, i) => (
        <li key={l} className="relative flex flex-1 items-center gap-3 sm:flex-col sm:gap-2 sm:text-center" aria-current={i === cur ? "step" : undefined}>
          {i > 0 && <span aria-hidden className={cn("absolute left-1/2 top-3.5 hidden h-0.5 w-full -translate-x-full sm:block", i <= cur ? "bg-primary" : "bg-border")} />}
          <span className={cn("relative z-10 grid size-7 place-items-center rounded-full text-xs font-bold", i <= cur ? "bg-primary text-primary-foreground" : "bg-border text-muted-foreground")}>{i < cur ? <Check className="size-4" /> : i + 1}</span>
          <span className={cn("text-xs", i === cur ? "font-bold" : "text-muted-foreground")}>{l}</span>
        </li>
      ))}
    </ol>
  );
}
