"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ExternalLink, Loader2, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AdminTitle } from "@/components/admin/admin-shell";
import { OrderStatusBadge, PaymentBadge } from "@/components/shared/badges";
import { CancelOrderDialog } from "@/components/shared/cancel-order-dialog";
import { OrderTimeline } from "@/components/shared/order-timeline";
import { ProductImage } from "@/components/shared/product-image";
import { QueryBoundary } from "@/components/shared/states";
import { ORDER_STATUS } from "@/lib/constants";
import { routes } from "@/lib/routes";
import { fmtDate, money } from "@/lib/utils";
import { nextStatus } from "@/services/orders";
import { useAdminCancelOrder, useAdminOrder, useAdvanceOrder } from "@/services/orders";
import type { Order } from "@/types";
import { Card } from "@/components/ui/card";
import { AdminOrderDetailSkeleton } from "@/components/shared/skeletons";

function mapsUrl(o: Order): string | null {
  if (o.type !== "DELIVERY") return null;
  const d = o.delivery;
  if (d?.lat != null && d?.lng != null && Number.isFinite(d.lat) && Number.isFinite(d.lng)) {
    return `https://www.google.com/maps?q=${d.lat},${d.lng}`;
  }
  const q =
    d?.formattedAddress ||
    [d?.houseNo, d?.line, d?.line2, d?.landmark, d?.city, d?.postcode, d?.country].filter(Boolean).join(", ") ||
    o.address;
  if (!q) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

export default function AdminOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const q = useAdminOrder(orderId);
  const advance = useAdvanceOrder();
  const cancel = useAdminCancelOrder();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-3">
        <Link href={routes.admin.orders}>
          <ArrowLeft className="size-4" />
          All orders
        </Link>
      </Button>
      <QueryBoundary q={q} skeleton={<AdminOrderDetailSkeleton />}>
        {(o) => {
          const next = nextStatus(o);
          const canCancel = !["DELIVERED", "CANCELLED", "REFUND_PENDING"].includes(o.status);
          const map = mapsUrl(o);
          const d = o.delivery;
          return (
            <>
              <AdminTitle title={o.number} subtitle={`Placed ${fmtDate(o.createdAt)} by ${o.customerName}`}>
                <div className="flex gap-2">
                  <OrderStatusBadge status={o.status} />
                  <PaymentBadge status={o.paymentStatus} />
                </div>
              </AdminTitle>
              <div className="grid items-start gap-6 xl:grid-cols-[1fr_340px]">
                <div className="space-y-6">
                  <Card as="section" className="space-y-4">
                    <h2 className="font-bold">Progress</h2>
                    <OrderTimeline order={o} />
                    {o.status === "REFUND_PENDING" && (
                      <p
                        role="status"
                        className="flex items-center gap-2 rounded-lg bg-danger px-4 py-3 text-sm font-semibold text-danger-foreground"
                      >
                        <Loader2 className="size-4 animate-spin" />
                        Refund in progress. The system retries until the gateway confirms.
                      </p>
                    )}
                  </Card>
                  <Card as="section">
                    <h2 className="mb-3 font-bold">Items</h2>
                    <ul className="space-y-3">
                      {o.items.map((i) => (
                        <li key={i.productId} className="flex items-center gap-3">
                          <ProductImage src={i.image} alt="" className="size-12 border border-border" />
                          <span className="flex-1">
                            <b>{i.name}</b>
                            <br />
                            <span className="text-xs text-muted-foreground">
                              {i.qty} × {money(i.price)}
                            </span>
                          </span>
                          <b>{money(i.price * i.qty)}</b>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 flex justify-between border-t border-border pt-3 text-lg">
                      <b>Total</b>
                      <b className="text-primary">{money(o.total)}</b>
                    </p>
                  </Card>
                  <Card as="section">
                    <h2 className="mb-3 font-bold">Order events</h2>
                    <ul className="space-y-1 font-mono text-xs text-muted-foreground">
                      {o.events.map((e, i) => (
                        <li key={i}>
                          {fmtDate(e.at)} {e.text}
                        </li>
                      ))}
                    </ul>
                  </Card>
                </div>
                <Card as="aside" className="space-y-4">
                  <h2 className="font-bold">Customer & delivery</h2>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                    <dt className="text-muted-foreground">Customer</dt>
                    <dd className="font-semibold">{o.customerName}</dd>
                    <dt className="text-muted-foreground">{o.type === "DELIVERY" ? "Deliver to" : "Pickup"}</dt>
                    <dd className="font-semibold">
                      {o.type === "DELIVERY" ? (
                        <div className="space-y-1">
                          {d?.houseNo ? <p>House / Plot: {d.houseNo}</p> : null}
                          {d?.line ? <p>{d.line}</p> : null}
                          {d?.line2 ? <p className="font-normal text-muted-foreground">{d.line2}</p> : null}
                          {d?.landmark ? <p className="font-normal text-muted-foreground">Near {d.landmark}</p> : null}
                          <p className="font-normal text-muted-foreground">
                            {[d?.city, d?.postcode, d?.country].filter(Boolean).join(", ") || o.address}
                          </p>
                          {!d && o.address ? <p>{o.address}</p> : null}
                        </div>
                      ) : (
                        o.scheduledAt ? fmtDate(o.scheduledAt) : "—"
                      )}
                    </dd>
                    {o.type === "DELIVERY" && d?.phone ? (
                      <>
                        <dt className="text-muted-foreground">Phone</dt>
                        <dd>
                          <a
                            href={`tel:${d.phone}`}
                            className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
                          >
                            <Phone className="size-3.5" />
                            {d.phone}
                          </a>
                        </dd>
                      </>
                    ) : null}
                    <dt className="text-muted-foreground">Payment</dt>
                    <dd className="font-semibold">{o.paymentId ?? "Not paid"}</dd>
                  </dl>

                  {o.type === "DELIVERY" && map && (
                    <Button asChild className="w-full gap-2" variant="outline">
                      <a href={map} target="_blank" rel="noreferrer">
                        <MapPin className="size-4" />
                        Open in Google Maps
                        <ExternalLink className="size-3.5 opacity-70" />
                      </a>
                    </Button>
                  )}

                  {o.type === "DELIVERY" && d?.lat != null && d?.lng != null && (
                    <p className="text-center text-xs text-muted-foreground">
                      Pin: {d.lat.toFixed(5)}, {d.lng.toFixed(5)}
                    </p>
                  )}

                  <div className="space-y-2 border-t border-border pt-4">
                    <h2 className="font-bold">Actions</h2>
                    {next ? (
                      <Button
                        className="w-full"
                        disabled={advance.isPending}
                        onClick={() =>
                          advance.mutate(o.id, {
                            onSuccess: () => toast.success(`Status changed to ${ORDER_STATUS[next].label}`),
                          })
                        }
                      >
                        Move to: {ORDER_STATUS[next].label}
                      </Button>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        {o.status === "PENDING"
                          ? "Waiting for the customer to pay."
                          : "No further status changes."}
                      </p>
                    )}
                    {canCancel && (
                      <Button variant="destructive" className="w-full" onClick={() => setOpen(true)}>
                        Cancel{o.paymentStatus === "PAID" ? " and refund" : ""}
                      </Button>
                    )}
                  </div>
                </Card>
              </div>
              <CancelOrderDialog
                order={o}
                open={open}
                onOpenChange={setOpen}
                pending={cancel.isPending}
                onSubmit={(v) =>
                  cancel.mutateAsync({
                    id: o.id,
                    reason: v.note.trim() ? `${v.reason}: ${v.note.trim()}` : v.reason,
                  })
                }
              />
            </>
          );
        }}
      </QueryBoundary>
    </>
  );
}