"use client";
import { Reveal } from "@/components/shared/reveal";
import { useState } from "react";
import Link from "next/link";
import { PackageOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge, PaymentBadge } from "@/components/shared/badges";
import { Countdown } from "@/components/shared/countdown";
import { Pagination } from "@/components/shared/pagination";
import { PageHero } from "@/components/shared/page-hero";
import { ProductImage } from "@/components/shared/product-image";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { routes } from "@/lib/routes";
import { cn, fmtDate, money } from "@/lib/utils";
import { useMyOrders } from "@/services/orders";
import type { OrderGroup } from "@/services/orders";
import { OrdersListSkeleton } from "@/components/shared/skeletons";

const GROUPS: [OrderGroup, string][] = [["all", "All"], ["active", "Active"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]];

export default function OrdersPage() {
  const [group, setGroup] = useState<OrderGroup>("all");
  const [page, setPage] = useState(1);
  const q = useMyOrders({ group, page });
  return (
    <>
      <PageHero title="My Orders" crumbs={[{ label: "My Orders" }]}>{q.data && <p className="text-sm text-muted-foreground">{q.data.meta.total} order{q.data.meta.total === 1 ? "" : "s"}</p>}</PageHero>
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-5 sm:pt-8">
        <Reveal variant="up" delay={20}><div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Order filter">
          {GROUPS.map(([g, l]) => <button key={g} role="tab" aria-selected={group === g} onClick={() => { setGroup(g); setPage(1); }} className={cn("rounded-full border-2 px-5 py-2 text-sm font-semibold transition-colors hover:border-primary", group === g ? "border-primary bg-primary text-primary-foreground" : "border-border")}>{l}</button>)}
        </div></Reveal>
        <QueryBoundary q={q} skeleton={<OrdersListSkeleton />} isEmpty={(d) => d.data.length === 0} empty={<EmptyState icon={PackageOpen} title={group === "all" ? "No orders yet" : "No orders in this view"} description="When you place an order it will show up here." action={<Button asChild><Link href={routes.shop}>Start shopping</Link></Button>} />}>
          {(d) => (
            <>
              <ul className="space-y-4">
                {d.data.map((o, i) => {
                  const n = o.items.reduce((a, i) => a + i.qty, 0);
                  return (
                    <Reveal as="li" key={o.id} variant="up" delay={Math.min(i, 6) * 50} className="card-lift rounded-2xl border border-border bg-card p-4 list-none sm:p-5">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><p className="text-sm sm:text-base"><b>{o.number}</b> <span className="text-xs text-muted-foreground sm:text-sm">· {fmtDate(o.createdAt)}</span></p><div className="flex flex-wrap gap-1.5 sm:gap-2"><OrderStatusBadge status={o.status} /><PaymentBadge status={o.paymentStatus} /></div></div>
                      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
                        <div className="flex">{o.items.slice(0, 3).map((i, k) => <ProductImage key={i.productId} src={i.image} alt={i.name} size={40} className={cn("size-10 border-2 border-card ring-1 ring-border sm:size-12", k > 0 && "-ml-3")} />)}{o.items.length > 3 && <span className="-ml-3 grid size-10 place-items-center rounded-xl bg-muted text-xs font-bold ring-1 ring-border sm:size-12">+{o.items.length - 3}</span>}</div>
                        <div className="min-w-0 flex-1"><b className="text-sm sm:text-base">{n} item{n > 1 ? "s" : ""}</b><br /><span className="text-xs text-muted-foreground sm:text-sm">{o.type === "DELIVERY" ? "Delivery" : "Pickup"}</span></div>
                        <b className="text-base text-primary sm:text-lg">{money(o.total)}</b>
                        <div className="flex flex-wrap gap-2"><Button asChild variant="outline" size="sm"><Link href={routes.order(o.id)}>View details</Link></Button>{o.status === "PENDING" && <Button asChild size="sm"><Link href={routes.payment(o.id)}>Pay now</Link></Button>}</div>
                      </div>
                      {o.status === "PENDING" && <p className="mt-3 rounded-lg bg-warning px-3 py-2 text-xs text-warning-foreground sm:mt-4 sm:px-4 sm:text-sm">Pay within <b><Countdown deadline={o.payDeadline} /></b> or this order is cancelled.</p>}
                    </Reveal>
                  );
                })}
              </ul>
              <Pagination page={d.meta.page} totalPages={d.meta.totalPages} onChange={setPage} />
            </>
          )}
        </QueryBoundary>
      </div>
    </>
  );
}
