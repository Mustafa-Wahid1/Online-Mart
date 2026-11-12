"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { AdminTitle } from "@/components/admin/admin-shell";
import { DataTable } from "@/components/admin/data-table";
import { OrderStatusBadge, PaymentBadge } from "@/components/shared/badges";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { ORDER_STATUS } from "@/lib/constants";
import { routes } from "@/lib/routes";
import { cn, fmtDate, money } from "@/lib/utils";
import { nextStatus } from "@/services/orders";
import { useAdminOrders, useAdvanceOrder } from "@/services/orders";
import type { OrderStatus } from "@/types";
import { AdminOrdersSkeleton } from "@/components/shared/skeletons";

export default function AdminOrdersPage() {
  const [status, setStatus] = useState<OrderStatus | "ALL">("ALL");
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setTerm(q); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  const orders = useAdminOrders({ status, q: term, page });
  const advance = useAdvanceOrder();
  return (
    <>
      <AdminTitle title="Orders" subtitle="Move orders through the store workflow." />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-full sm:w-72"><Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" /><Input className="pl-9" placeholder="Search order or customer" aria-label="Search orders" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select className="w-full sm:w-52" aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value as OrderStatus | "ALL"); setPage(1); }}>
          <option value="ALL">All statuses</option>
          {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </Select>
      </div>
      <QueryBoundary q={orders} skeleton={<AdminOrdersSkeleton />} isEmpty={(d) => d.data.length === 0} empty={<EmptyState icon={ClipboardList} title="No orders found" description="Try another status or search term." />}>
        {(d) => (
          <div className={cn(orders.isPlaceholderData && "opacity-60")}>
            <DataTable
              className="text-xs [&_th]:px-2.5 [&_th]:py-2.5 [&_td]:px-2.5 [&_td]:py-2"
              head={["Order", "Customer", "Type", "Status", "Payment", "Total", "Placed", "Action"]}
            >
              {d.data.map((o) => {
                const next = nextStatus(o);
                return (
                  <tr key={o.id} className="text-xs">
                    <td>
                      <Link href={routes.admin.order(o.id)} className="font-semibold text-primary hover:underline">
                        {o.number}
                      </Link>
                    </td>
                    <td className="max-w-[140px] truncate" title={o.customerName || undefined}>
                      {o.customerName || <span className="text-muted-foreground">—</span>}
                    </td>
                    <td className="whitespace-nowrap">{o.type === "DELIVERY" ? "Delivery" : "Pickup"}</td>
                    <td><OrderStatusBadge status={o.status} /></td>
                    <td><PaymentBadge status={o.paymentStatus} /></td>
                    <td className="whitespace-nowrap font-semibold">{money(o.total)}</td>
                    <td className="whitespace-nowrap text-muted-foreground">{fmtDate(o.createdAt)}</td>
                    <td className="whitespace-nowrap">
                      {next ? (
                        <Button size="sm" variant="outline" className="h-7 px-2 text-[11px]" disabled={advance.isPending} onClick={() => advance.mutate(o.id)}>
                          {ORDER_STATUS[next].label}
                        </Button>
                      ) : (
                        <Button asChild size="sm" variant="ghost" className="h-7 px-2 text-[11px]">
                          <Link href={routes.admin.order(o.id)}>View</Link>
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </DataTable>
            <Pagination page={d.meta.page} totalPages={d.meta.totalPages} onChange={setPage} />
          </div>
        )}
      </QueryBoundary>
    </>
  );
}
