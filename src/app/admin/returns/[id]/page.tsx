"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Package } from "lucide-react";
import Link from "next/link";
import { AdminTitle } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/lib/routes";
import { cn, fmtDate, money } from "@/lib/utils";
import * as api from "@/lib/networking/client";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { errMsg } from "@/lib/api-error";
import { toPence } from "@/lib/networking/mappers";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-500/15 text-amber-700",
  APPROVED: "bg-primary/15 text-primary",
  REJECTED: "bg-destructive/15 text-destructive",
  COMPLETED: "bg-emerald-500/15 text-emerald-700",
};

export default function AdminReturnDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const ready = useAuthReady();
  const [notes, setNotes] = useState<string | null>(null);

  const ret = useQuery({
    queryKey: ["admin", "return", id],
    queryFn: () => api.adminGetReturn(id),
    enabled: ready && !!id,
  });

  const update = useMutation({
    mutationFn: (body: { status: "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED"; adminNotes?: string }) =>
      api.adminUpdateReturnStatus(id, body),
    onSuccess: () => {
      toast.success("Return updated");
      qc.invalidateQueries({ queryKey: ["admin", "return", id] });
      qc.invalidateQueries({ queryKey: ["admin", "returns"] });
      // Completing a return refunds the order, restocks items and updates customer totals.
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      qc.invalidateQueries({ queryKey: ["inventory"] });
      qc.invalidateQueries({ queryKey: ["ledger"] });
      qc.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: (e) => toast.error("Update failed", { description: errMsg(e) }),
  });

  if (ret.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (ret.isError || !ret.data) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">Return not found</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href={routes.admin.returns}>Back to Returns</Link>
        </Button>
      </div>
    );
  }

  const r = ret.data;
  const adminNotes = notes ?? r.adminNotes ?? "";

  const setStatus = (status: "APPROVED" | "REJECTED" | "COMPLETED") => {
    if (status === "REJECTED" && adminNotes.trim().length < 3) {
      toast.error("Add a reason first", { description: "The customer will see this message, so explain why the return is rejected." });
      return;
    }
    update.mutate({ status, adminNotes: adminNotes.trim() });
  };

  return (
    <>
      <div className="mb-4">
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2">
          <Link href={routes.admin.returns}>
            <ArrowLeft className="size-4" /> Back
          </Link>
        </Button>
        <AdminTitle
          title={`Return #${r.id.slice(-6).toUpperCase()}`}
          subtitle={`Order ${r.orderNumber} · ${fmtDate(r.createdAt)}`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardTitle className="mb-4">Returned Items</CardTitle>
            <div className="space-y-3">
              {r.items.map((item) => (
                <div key={item.productId} className="flex items-center gap-3 rounded-lg border p-3">
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt="" className="size-12 rounded-md object-cover" />
                  ) : (
                    <div className="grid size-12 place-items-center rounded-md bg-muted">
                      <Package className="size-5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Qty {item.quantity} · {money(toPence(item.unitPrice))}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardTitle className="mb-4">Reason & Comments</CardTitle>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Reason</p>
                <p className="text-sm font-semibold">{r.reasonLabel}</p>
              </div>
              {r.comments && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Customer comments</p>
                  <p className="whitespace-pre-wrap text-sm">{r.comments}</p>
                </div>
              )}
              {r.images?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {r.images.map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={src} alt="" className="size-20 rounded-lg border object-cover" />
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardTitle className="mb-4">Status</CardTitle>
            <div className="space-y-4">
              <Badge className={cn("text-xs", STATUS_STYLE[r.status])}>
                {r.status}
              </Badge>

              <div>
                <label htmlFor="customer-message" className="mb-1.5 block text-sm font-medium">
                  Message to customer
                </label>
                <Textarea
                  id="customer-message"
                  value={adminNotes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  maxLength={1000}
                  placeholder="Explain your decision, for example why the return is rejected."
                />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  The customer sees this on their Returns page. A reason is required to reject.
                </p>
              </div>

              {r.status === "PENDING" && (
                <div className="flex flex-col gap-2">
                  <Button disabled={update.isPending} onClick={() => setStatus("APPROVED")}>
                    Approve
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={update.isPending}
                    onClick={() => setStatus("REJECTED")}
                  >
                    Reject
                  </Button>
                </div>
              )}
              {r.status === "APPROVED" && (
                <div className="space-y-2">
                  <Button className="w-full" disabled={update.isPending} onClick={() => setStatus("COMPLETED")}>
                    Complete &amp; refund
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    This refunds the customer through the payment gateway, updates the order&apos;s payment status and
                    puts resellable items back in stock. Items returned as damaged or poor quality are not restocked. It
                    cannot be undone.
                  </p>
                </div>
              )}
              {r.status === "COMPLETED" && r.refundAmount != null && (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
                  <p className="font-semibold text-emerald-700">Refunded {money(toPence(r.refundAmount))}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {r.refundedAt ? fmtDate(r.refundedAt) : ""}
                    {r.restocked ? " · Items restocked" : " · Items not restocked"}
                  </p>
                </div>
              )}
              {(r.status === "REJECTED" || r.status === "COMPLETED") && (
                <Button
                  variant="outline"
                  disabled={update.isPending}
                  onClick={() => update.mutate({ status: r.status, adminNotes })}
                >
                  Save message
                </Button>
              )}
            </div>
          </Card>

          <Card>
            <CardTitle className="mb-4">Customer</CardTitle>
            <div className="space-y-1 text-sm">
              <p className="font-semibold">{r.customerName || "—"}</p>
              <p className="text-muted-foreground">{r.customerEmail || "—"}</p>
              {r.customerPhone && <p className="text-muted-foreground">{r.customerPhone}</p>}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
