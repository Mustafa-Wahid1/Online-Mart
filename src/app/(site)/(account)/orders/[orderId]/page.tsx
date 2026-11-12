"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge, PaymentBadge } from "@/components/shared/badges";
import { Reveal } from "@/components/shared/reveal";
import { CancelOrderDialog } from "@/components/shared/cancel-order-dialog";
import { OrderTimeline } from "@/components/shared/order-timeline";
import { PageHero } from "@/components/shared/page-hero";
import { ProductImage } from "@/components/shared/product-image";
import { QueryBoundary } from "@/components/shared/states";
import { routes } from "@/lib/routes";
import { fmtDate, money } from "@/lib/utils";
import { useCancelOrder, useMyOrder } from "@/services/orders";
import { Card } from "@/components/ui/card";
import { OrderDetailSkeleton } from "@/components/shared/skeletons";

export default function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const q = useMyOrder(orderId);
  const cancel = useCancelOrder();
  const [open, setOpen] = useState(false);
  return (
    <>
      <PageHero title={q.data?.number ?? "Order"} crumbs={[{ label: "My Orders", href: routes.orders }, { label: q.data?.number ?? "Order" }]}>{q.data && <p className="text-sm text-muted-foreground">Placed on {fmtDate(q.data.createdAt)}</p>}</PageHero>
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-5 sm:pt-8"><Reveal variant="up" delay={40}>
        <QueryBoundary q={q} skeleton={<OrderDetailSkeleton />}>
          {(o) => {
            const canCancel = o.status === "PENDING" || o.status === "CONFIRMED";
            const preparing = ["PROCESSING", "READY_FOR_PICKUP", "READY_FOR_DELIVERY"].includes(o.status);
            return (
              <div className="grid items-start gap-7 lg:grid-cols-[1fr_340px]">
                <div className="space-y-5">
                  <Card as="section" className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Order status</h2><div className="flex gap-2"><OrderStatusBadge status={o.status} /><PaymentBadge status={o.paymentStatus} /></div></div>
                    <OrderTimeline order={o} />
                    {o.status === "REFUND_PENDING" && <p role="status" className="flex items-center gap-2 rounded-lg border-l-4 border-destructive bg-danger px-4 py-3 text-sm font-semibold text-danger-foreground"><Loader2 className="size-4 animate-spin" />Refund in progress. Contacting the gateway…</p>}
                    {o.status === "CANCELLED" && <p className="rounded-lg border-l-4 border-destructive bg-danger px-4 py-3 text-sm font-semibold text-danger-foreground">This order was cancelled{o.cancelReason ? ` · ${o.cancelReason}` : ""}{o.paymentStatus === "REFUNDED" ? ". Your payment was refunded." : "."}</p>}
                  </Card>
                  <Card as="section">
                    <h2 className="mb-3 font-bold">Items</h2>
                    <ul className="divide-y divide-border">{o.items.map((i) => <li key={i.productId} className="flex items-center gap-3 py-3 text-sm"><ProductImage src={i.image} alt="" size={44} className="size-12 border border-border" /><span className="flex-1"><b>{i.name}</b><br /><span className="text-xs text-muted-foreground">{i.qty} × {money(i.price)}</span></span><b>{money(i.price * i.qty)}</b></li>)}</ul>
                  </Card>
                </div>
                <Card as="aside" className="space-y-3 lg:sticky lg:top-4">
                  <h2 className="text-lg font-bold">Summary</h2>
                  <div className="flex justify-between text-sm"><span>Subtotal</span><b>{money(o.total)}</b></div>
                  <div className="flex justify-between text-sm"><span>Shipping</span><b>$0.00</b></div>
                  <div className="flex justify-between border-t border-border pt-3 text-lg"><b>Total</b><b className="text-primary">{money(o.total)}</b></div>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 border-t border-border pt-3 text-sm"><dt className="text-muted-foreground">{o.type === "DELIVERY" ? "Delivery to" : "Pickup time"}</dt><dd className="font-semibold">{o.type === "DELIVERY" ? o.address : o.scheduledAt ? fmtDate(o.scheduledAt) : "—"}</dd>{o.type === "DELIVERY" && o.scheduledAt && (<><dt className="text-muted-foreground">Delivery time</dt><dd className="font-semibold">{fmtDate(o.scheduledAt)}</dd></>)}<dt className="text-muted-foreground">Payment</dt><dd className="font-semibold">{o.paymentId ?? "Not paid yet"}</dd></dl>
                  {o.status === "PENDING" && <Button asChild size="lg" className="w-full"><Link href={routes.payment(o.id)}>Pay now</Link></Button>}
                  {canCancel && <Button variant="destructive" className="w-full" onClick={() => setOpen(true)}>Cancel order</Button>}
                  {preparing && <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">This order is already being prepared and can’t be cancelled.</p>}
                  <details className="text-xs"><summary className="cursor-pointer font-semibold text-muted-foreground">Order events</summary><ul className="mt-2 space-y-1 rounded-lg bg-muted p-3 font-mono">{o.events.map((e, i) => <li key={i}>{fmtDate(e.at)} {e.text}</li>)}</ul></details>
                </Card>
                <CancelOrderDialog order={o} open={open} onOpenChange={setOpen} pending={cancel.isPending} onSubmit={(v) => cancel.mutateAsync({ id: o.id, reason: v.reason, note: v.note })} />
              </div>
            );
          }}
        </QueryBoundary>
      </Reveal></div>
    </>
  );
}
