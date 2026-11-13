"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Banknote,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  MessageSquare,
  Package,
  RotateCcw,
  ShoppingBag,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { AdminTitle } from "@/components/admin/admin-shell";
import { OrderStatusBadge } from "@/components/shared/badges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ORDER_STATUS } from "@/lib/constants";
import { routes } from "@/lib/routes";
import { cn, money } from "@/lib/utils";
import * as api from "@/lib/networking/client";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { useAdminOrders } from "@/services/orders";
import { useAuthStore } from "@/stores/auth-store";
import type { OrderStatus } from "@/types";

type BadgeTone = NonNullable<React.ComponentProps<typeof Badge>["tone"]>;

const STATUSES = Object.keys(ORDER_STATUS) as OrderStatus[];

/** Order statuses grouped into the stages a store owner actually thinks in. */
const STAGES: { key: string; label: string; statuses: OrderStatus[]; bar: string }[] = [
  { key: "payment", label: "Awaiting payment", statuses: ["PENDING"], bar: "bg-amber-500" },
  { key: "progress", label: "In progress", statuses: ["CONFIRMED", "PROCESSING"], bar: "bg-sky-500" },
  { key: "ready", label: "Ready", statuses: ["READY_FOR_PICKUP", "READY_FOR_DELIVERY"], bar: "bg-lime-500" },
  { key: "delivered", label: "Delivered", statuses: ["DELIVERED"], bar: "bg-emerald-600" },
  { key: "closed", label: "Cancelled or refunding", statuses: ["CANCELLED", "REFUND_PENDING"], bar: "bg-rose-500" },
];

const RETURN_TONE: Record<string, BadgeTone> = {
  PENDING: "warning",
  APPROVED: "info",
  REJECTED: "danger",
  COMPLETED: "success",
};

const TONE_BOX: Record<BadgeTone, string> = {
  neutral: "bg-muted text-muted-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  info: "bg-info text-info-foreground",
  danger: "bg-danger text-danger-foreground",
};

const label = (s: string) => {
  const t = s.replace(/_/g, " ").toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

const FOCUS = "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40 focus-visible:ring-inset";

/* ---------- small building blocks ---------- */

function Panel({
  title,
  note,
  action,
  children,
  className,
}: {
  title: string;
  note?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("overflow-hidden p-0", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-base font-bold">{title}</h2>
          {note && <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>}
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}

const PanelLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="shrink-0 rounded-md text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40">
    {children}
  </Link>
);

function Kpi({
  label: title,
  value,
  hint,
  icon: Icon,
  href,
  loading,
}: {
  label: string;
  value?: number;
  hint?: string;
  icon: LucideIcon;
  href: string;
  loading?: boolean;
}) {
  return (
    <Link href={href} className={cn("group flex flex-col gap-2 bg-card p-5 transition-colors hover:bg-muted/50", FOCUS)}>
      <div className="flex items-center justify-between gap-2 text-muted-foreground">
        <span className="text-sm font-medium">{title}</span>
        <Icon className="size-4" aria-hidden />
      </div>
      {loading ? (
        <Skeleton className="h-9 w-20" />
      ) : (
        <p className="text-3xl font-bold tabular-nums tracking-tight">{value === undefined ? "—" : value.toLocaleString()}</p>
      )}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </Link>
  );
}

function AttentionRow({
  icon: Icon,
  title,
  count,
  tone,
  href,
  loading,
}: {
  icon: LucideIcon;
  title: string;
  count?: number;
  tone: BadgeTone;
  href: string;
  loading?: boolean;
}) {
  const active = (count ?? 0) > 0;
  return (
    <li>
      <Link href={href} className={cn("flex items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/50", FOCUS)}>
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", active ? TONE_BOX[tone] : TONE_BOX.neutral)}>
          <Icon className="size-4" aria-hidden />
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{title}</span>
        {loading ? (
          <Skeleton className="h-5 w-6" />
        ) : (
          <span className={cn("text-sm tabular-nums", active ? "font-bold" : "text-muted-foreground")}>{count ?? "—"}</span>
        )}
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
    </li>
  );
}

const ListSkeleton = ({ rows = 4 }: { rows?: number }) => (
  <div className="space-y-3 p-5" aria-busy="true">
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} className="h-10 w-full" />
    ))}
  </div>
);

const EmptyNote = ({ icon: Icon, text }: { icon: LucideIcon; text: string }) => (
  <div className="grid place-items-center gap-2 px-5 py-10 text-center">
    <Icon className="size-6 text-muted-foreground" aria-hidden />
    <p className="text-sm text-muted-foreground">{text}</p>
  </div>
);

const LoadError = ({ text, onRetry }: { text: string; onRetry: () => void }) => (
  <div role="alert" className="flex flex-col items-center gap-2 px-5 py-10 text-center">
    <p className="text-sm text-muted-foreground">{text}</p>
    <Button variant="outline" size="sm" onClick={onRetry}>
      Try again
    </Button>
  </div>
);

/* ---------- page ---------- */

export default function AdminDashboardPage() {
  const ready = useAuthReady();
  const user = useAuthStore((s) => s.user);

  // Empty on the server, real date in the browser: no time-zone hydration mismatch.
  const today = useSyncExternalStore(
    () => () => {},
    () => format(new Date(), "EEEE, d MMMM yyyy"),
    () => "",
  );

  const orders = useAdminOrders({ page: 1 });

  // One request returns the exact count for every status.
  // The "admin-orders" prefix means live order events refresh this too.
  const statusCounts = useQuery({
    queryKey: ["admin-orders", "status-counts"],
    queryFn: () => api.adminOrderStatusCounts(),
    enabled: ready,
    staleTime: 30_000,
  });
  const countsLoading = statusCounts.isLoading;
  const byStatus = Object.fromEntries(
    STATUSES.map((s) => [s, statusCounts.data?.[s] ?? 0]),
  ) as Record<OrderStatus, number>;
  const sum = (list: OrderStatus[]) => list.reduce((n, s) => n + byStatus[s], 0);

  const customers = useQuery({
    queryKey: ["admin", "customers", "count"],
    queryFn: () => api.listCustomers({ page: 1 }),
    select: (d) => d.meta.total,
    enabled: ready,
    staleTime: 60_000,
  });
  const products = useQuery({
    queryKey: ["admin", "products", "count"],
    queryFn: () => api.adminListProducts({ page: 1 }),
    select: (d) => d.meta.total,
    enabled: ready,
    staleTime: 60_000,
  });
  const returnCounts = useQuery({
    queryKey: ["admin", "returns", "status-counts"],
    queryFn: () => api.adminReturnStatusCounts(),
    enabled: ready,
    staleTime: 30_000,
  });
  const pendingReturns = useQuery({
    queryKey: ["admin", "returns", { status: "PENDING", page: 1 }],
    queryFn: () => api.adminListReturns({ status: "PENDING", page: 1, limit: 5 }),
    enabled: ready,
  });
  const recentReturns = useQuery({
    queryKey: ["admin", "returns", { page: 1 }],
    queryFn: () => api.adminListReturns({ page: 1, limit: 5 }),
    enabled: ready,
  });
  const contacts = useQuery({
    queryKey: ["admin", "contacts", { status: "NEW", page: 1 }],
    queryFn: () => api.adminListContacts({ status: "NEW", page: 1, limit: 5 }),
    enabled: ready,
  });

  const pipelineTotal = STAGES.reduce((n, g) => n + sum(g.statuses), 0);
  const activeOrders = sum(["PENDING", "CONFIRMED", "PROCESSING", "READY_FOR_PICKUP", "READY_FOR_DELIVERY"]);
  const toProcess = sum(["CONFIRMED", "PROCESSING"]);
  const refunds = byStatus.REFUND_PENDING;
  const returnsOpen = pendingReturns.data?.meta?.total;
  const messagesNew = contacts.data?.meta?.total;
  const attentionTotal = toProcess + refunds + (returnsOpen ?? 0) + (messagesNew ?? 0);
  const attentionLoading = countsLoading || pendingReturns.isLoading || contacts.isLoading;

  const firstName = user?.name?.trim().split(" ")[0];
  const subtitle = `Welcome back${firstName ? `, ${firstName}` : ""}.${today ? ` Today is ${today}.` : ""}`;
  const recent = orders.data?.data?.slice(0, 6) ?? [];

  return (
    <div className="space-y-6">
      <AdminTitle title="Dashboard" subtitle={subtitle}>
        <Button asChild size="sm">
          <Link href={routes.admin.orders}>
            <ShoppingBag className="size-4" aria-hidden /> Manage orders
          </Link>
        </Button>
      </AdminTitle>

      {/* Key numbers, one joined strip */}
      <section aria-label="Key numbers" className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
        <Kpi
          label="Total orders"
          icon={ShoppingBag}
          href={routes.admin.orders}
          value={orders.data?.meta?.total}
          loading={orders.isLoading}
          hint={countsLoading ? undefined : `${byStatus.DELIVERED.toLocaleString()} delivered`}
        />
        <Kpi
          label="Active orders"
          icon={Truck}
          href={routes.admin.orders}
          value={activeOrders}
          loading={countsLoading}
          hint={countsLoading ? undefined : `${byStatus.PENDING.toLocaleString()} awaiting payment`}
        />
        <Kpi label="Customers" icon={Users} href={routes.admin.customers} value={customers.data} loading={customers.isLoading} />
        <Kpi label="Products" icon={Package} href={routes.admin.products} value={products.data} loading={products.isLoading} />
      </section>

      {/* Pipeline across the full width */}
      <Panel
        title="Order pipeline"
        note={pipelineTotal ? `${pipelineTotal.toLocaleString()} orders by stage` : undefined}
        action={<PanelLink href={routes.admin.orders}>View orders</PanelLink>}
      >
        <div className="p-5">
          {countsLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : pipelineTotal === 0 ? (
            <EmptyNote icon={ShoppingBag} text="No orders yet. They will appear here as customers check out." />
          ) : (
            <>
              <div
                role="img"
                aria-label={STAGES.map((g) => `${g.label}: ${sum(g.statuses)}`).join(", ")}
                className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
              >
                {STAGES.map((g) => {
                  const n = sum(g.statuses);
                  return n > 0 ? <div key={g.key} className={cn("rounded-full", g.bar)} style={{ flexGrow: n, flexBasis: 0 }} /> : null;
                })}
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 xl:grid-cols-5">
                {STAGES.map((g) => {
                  const n = sum(g.statuses);
                  return (
                    <div key={g.key}>
                      <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className={cn("size-2.5 shrink-0 rounded-full", g.bar)} aria-hidden />
                        {g.label}
                      </dt>
                      <dd className="mt-1 flex items-baseline gap-2">
                        <span className="text-2xl font-semibold tabular-nums">{n.toLocaleString()}</span>
                        <span className="text-xs text-muted-foreground">{Math.round((n / pipelineTotal) * 100)}%</span>
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </>
          )}

          {/* Returns & refunds: a return does not change the order's own status, so it is tracked here. */}
          <div className="mt-6 border-t border-border pt-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold">Returns &amp; refunds</p>
              <PanelLink href={routes.admin.returns}>View returns</PanelLink>
            </div>
            {returnCounts.isLoading ? (
              <Skeleton className="mt-3 h-12 w-full" />
            ) : (
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                {(
                  [
                    ["Pending", returnCounts.data?.PENDING ?? 0, "bg-amber-500"],
                    ["Approved", returnCounts.data?.APPROVED ?? 0, "bg-sky-500"],
                    ["Completed (refunded)", returnCounts.data?.COMPLETED ?? 0, "bg-emerald-600"],
                    ["Rejected", returnCounts.data?.REJECTED ?? 0, "bg-rose-500"],
                  ] as const
                ).map(([label, n, bar]) => (
                  <div key={label}>
                    <dt className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className={cn("size-2.5 shrink-0 rounded-full", bar)} aria-hidden />
                      {label}
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold tabular-nums">{n.toLocaleString()}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </Panel>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        {/* Recent orders */}
        <Panel title="Recent orders" className="lg:col-span-2" action={<PanelLink href={routes.admin.orders}>View all</PanelLink>}>
          {orders.isLoading ? (
            <ListSkeleton rows={6} />
          ) : orders.isError ? (
            <LoadError text="Recent orders could not be loaded." onRetry={() => orders.refetch()} />
          ) : recent.length === 0 ? (
            <EmptyNote icon={ClipboardList} text="No orders yet." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th scope="col" className="px-5 py-3 font-medium">Order</th>
                    <th scope="col" className="px-3 py-3 font-medium">Customer</th>
                    <th scope="col" className="px-3 py-3 font-medium">Status</th>
                    <th scope="col" className="px-3 py-3 text-right font-medium">Total</th>
                    <th scope="col" className="hidden px-5 py-3 text-right font-medium sm:table-cell">Placed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recent.map((o) => (
                    <tr key={o.id} className="transition-colors hover:bg-muted/50">
                      <td className="px-5 py-3">
                        <Link href={routes.admin.order(o.id)} className="font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40">
                          {o.number}
                        </Link>
                      </td>
                      <td className="max-w-[10rem] truncate px-3 py-3">{o.customerName || "—"}</td>
                      <td className="px-3 py-3">
                        <OrderStatusBadge status={o.status} />
                      </td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums">{money(o.total)}</td>
                      <td className="hidden whitespace-nowrap px-5 py-3 text-right text-xs text-muted-foreground sm:table-cell">
                        {format(new Date(o.createdAt), "d MMM, h:mm a")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        {/* What needs doing now */}
        <Panel
          title="Needs your attention"
          note={attentionLoading ? undefined : attentionTotal === 0 ? "You are all caught up." : `${attentionTotal} open item${attentionTotal === 1 ? "" : "s"}`}
        >
          <ul className="divide-y divide-border">
            <AttentionRow icon={ClipboardList} title="Orders to prepare" count={toProcess} tone="info" href={routes.admin.orders} loading={countsLoading} />
            <AttentionRow icon={Banknote} title="Refunds pending" count={refunds} tone="danger" href={routes.admin.orders} loading={countsLoading} />
            <AttentionRow icon={RotateCcw} title="Return requests" count={returnsOpen} tone="warning" href={routes.admin.returns} loading={pendingReturns.isLoading} />
            <AttentionRow icon={MessageSquare} title="New messages" count={messagesNew} tone="success" href={routes.admin.contactMessages} loading={contacts.isLoading} />
          </ul>
        </Panel>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Panel title="Recent returns" action={<PanelLink href={routes.admin.returns}>View all</PanelLink>}>
          {recentReturns.isLoading ? (
            <ListSkeleton />
          ) : recentReturns.isError ? (
            <LoadError text="Returns could not be loaded." onRetry={() => recentReturns.refetch()} />
          ) : !recentReturns.data?.data?.length ? (
            <EmptyNote icon={CheckCircle2} text="No return requests." />
          ) : (
            <ul className="divide-y divide-border">
              {recentReturns.data.data.map((r) => (
                <li key={r.id}>
                  <Link href={routes.admin.return(r.id)} className={cn("flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-muted/50", FOCUS)}>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{r.orderNumber}</p>
                      <p className="truncate text-xs text-muted-foreground">{r.customerName || r.reasonLabel}</p>
                    </div>
                    <Badge tone={RETURN_TONE[r.status] ?? "neutral"}>{label(r.status)}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="New messages" action={<PanelLink href={routes.admin.contactMessages}>View all</PanelLink>}>
          {contacts.isLoading ? (
            <ListSkeleton />
          ) : contacts.isError ? (
            <LoadError text="Messages could not be loaded." onRetry={() => contacts.refetch()} />
          ) : !contacts.data?.data?.length ? (
            <EmptyNote icon={CheckCircle2} text="No new messages." />
          ) : (
            <ul className="divide-y divide-border">
              {contacts.data.data.map((c) => (
                <li key={c.id}>
                  <Link href={routes.admin.contactMessage(c.id)} className={cn("flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-muted/50", FOCUS)}>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{c.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{c.subject}</p>
                    </div>
                    <p className="shrink-0 text-xs text-muted-foreground">{format(new Date(c.createdAt), "d MMM")}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
