"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { RotateCcw, Search } from "lucide-react";
import { AdminTitle } from "@/components/admin/admin-shell";
import { DataTable } from "@/components/admin/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { routes } from "@/lib/routes";
import { cn, fmtDate } from "@/lib/utils";
import * as api from "@/lib/networking/client";
import { useAuthReady } from "@/hooks/use-auth-ready";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-500/15 text-amber-700",
  APPROVED: "bg-primary/15 text-primary",
  REJECTED: "bg-destructive/15 text-destructive",
  COMPLETED: "bg-emerald-500/15 text-emerald-700",
};

export default function AdminReturnsPage() {
  const ready = useAuthReady();
  const [status, setStatus] = useState("ALL");
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => {
      setTerm(q);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const returns = useQuery({
    queryKey: ["admin", "returns", { status, q: term, page }],
    queryFn: () => api.adminListReturns({ status, q: term, page, limit: 20 }),
    enabled: ready,
  });

  return (
    <>
      <AdminTitle
        title="Returns"
        subtitle="Return requests submitted by customers. Open a request to approve, reject or complete it."
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search order or customer"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select
          className="w-full sm:w-52"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="ALL">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="COMPLETED">Completed</option>
        </Select>
      </div>

      <QueryBoundary
        q={returns}
        skeleton={
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        }
        isEmpty={(d) => d.data.length === 0}
        empty={
          <EmptyState
            icon={RotateCcw}
            title="No return requests"
            description="Try another status or search term."
          />
        }
      >
        {(d) => (
          <div>
            <DataTable
              className="text-xs [&_th]:px-2.5 [&_th]:py-2.5 [&_td]:px-2.5 [&_td]:py-2"
              head={["Order", "Customer", "Reason", "Items", "Status", "Date"]}
            >
              {d.data.map((r) => (
                <tr key={r.id} className={cn("text-xs", r.status === "PENDING" && "bg-amber-500/5 font-medium")}>
                  <td>
                    <Link
                      href={routes.admin.return(r.id)}
                      className="font-semibold text-primary hover:underline"
                    >
                      #{r.orderNumber}
                    </Link>
                  </td>
                  <td className="max-w-[180px] truncate">{r.customerName || r.customerEmail || "—"}</td>
                  <td className="max-w-[180px] truncate">{r.reasonLabel || r.reason}</td>
                  <td>{r.items?.reduce((n, i) => n + i.quantity, 0) ?? 0}</td>
                  <td>
                    <Badge variant="secondary" className={cn("text-[10px]", STATUS_STYLE[r.status])}>
                      {r.status}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap text-muted-foreground">{fmtDate(r.createdAt)}</td>
                </tr>
              ))}
            </DataTable>
            <Pagination page={d.meta.page} totalPages={d.meta.totalPages} onChange={setPage} />
          </div>
        )}
      </QueryBoundary>
    </>
  );
}
