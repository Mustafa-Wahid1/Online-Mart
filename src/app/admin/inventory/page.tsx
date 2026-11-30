"use client";
import { useEffect, useState } from "react";
import { Boxes } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { AdminTitle } from "@/components/admin/admin-shell";
import { DataTable } from "@/components/admin/data-table";
import { StockBadge } from "@/components/shared/badges";
import { Pagination } from "@/components/shared/pagination";
import { Field } from "@/components/shared/field";
import { ProductImage } from "@/components/shared/product-image";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { ADJUST_REASONS } from "@/lib/constants";
import { fmtDate } from "@/lib/utils";
import { adjustSchema, type AdjustForm } from "@/modules/zod";
import { useAdjustStock, useInventory, useInventoryAll, useLedger } from "@/services/catalog";
import type { InventoryRow } from "@/types";
import { AdminInventorySkeleton, AdminLedgerSkeleton } from "@/components/shared/skeletons";

const HINT: Record<(typeof ADJUST_REASONS)[number], string> = {
  RECEIVED: "New stock arrived. Enter a positive number, e.g. 20.",
  ADJUSTMENT: "Correct the count. Positive or negative, e.g. -3.",
  DAMAGE: "Spoiled or damaged items. Must be negative, e.g. -3.",
  RETURN_TO_SUPPLIER: "Sent back to the supplier. Must be negative, e.g. -5.",
};

function AdjustDialog({ row, rows, open, onOpenChange }: { row: InventoryRow | null; rows: InventoryRow[]; open: boolean; onOpenChange: (o: boolean) => void }) {
  const adjust = useAdjustStock();
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<AdjustForm>({ resolver: zodResolver(adjustSchema), defaultValues: { productId: "", reason: "RECEIVED", qty: "", note: "" } });
  useEffect(() => { if (open) reset({ productId: row?.productId ?? "", reason: "RECEIVED", qty: "", note: "" }); }, [open, row, reset]);
  const reason = watch("reason");
  const cur = rows.find((r) => r.productId === watch("productId"));
  const onSubmit = handleSubmit(async (v) => { await adjust.mutateAsync({ productId: v.productId, reason: v.reason, qty: Number(v.qty), note: v.note }); toast.success("Stock updated"); onOpenChange(false); });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Adjust stock</DialogTitle>
        <DialogDescription>Every change is recorded in the transaction ledger. Stock can never go below 0.</DialogDescription>
        <form onSubmit={onSubmit} noValidate className="mt-4 space-y-4">
          <Field label="Product" error={errors.productId?.message} hint={cur ? `Currently ${cur.qtyOnHand} on hand` : undefined}><Select aria-invalid={!!errors.productId} {...register("productId")}><option value="">Choose a product</option>{rows.map((r) => <option key={r.productId} value={r.productId}>{r.name}</option>)}</Select></Field>
          <Field label="Reason" hint={HINT[reason]}><Select {...register("reason")}>{ADJUST_REASONS.map((r) => <option key={r}>{r}</option>)}</Select></Field>
          <Field label="Quantity (negative to decrease)" error={errors.qty?.message}><Input inputMode="numeric" placeholder="e.g. 20 or -3" aria-invalid={!!errors.qty} {...register("qty")} /></Field>
          <Field label="Note (optional)"><Input {...register("note")} /></Field>
          <div className="flex justify-end gap-3"><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit" disabled={adjust.isPending}>{adjust.isPending ? "Applying…" : "Apply adjustment"}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminInventoryPage() {
  const [invPage, setInvPage] = useState(1);
  const [ledgerPage, setLedgerPage] = useState(1);
  const inv = useInventory(invPage);
  const ledger = useLedger(ledgerPage);
  const allProducts = useInventoryAll(); // dropdown needs every product, not just this page
  const [edit, setEdit] = useState<InventoryRow | null | "open">(null);
  return (
    <>
      <AdminTitle title="Inventory" subtitle="Stock on hand and every movement."><Button onClick={() => setEdit("open")}>Adjust stock</Button></AdminTitle>
      <QueryBoundary q={inv} skeleton={<AdminInventorySkeleton />} isEmpty={(d) => d.data.length === 0} empty={<EmptyState icon={Boxes} title="No products yet" description="Add products first, then manage their stock here." />}>
        {(d) => (
          <>
            <DataTable head={["Product", "SKU", "On hand", "Low-stock level", "Status", ""]}>
              {d.data.map((r) => (
                <tr key={r.productId}>
                  <td><span className="flex items-center gap-3"><ProductImage src={r.image} alt="" size={40} className="size-10 shrink-0 border border-border" /><b>{r.name}</b></span></td><td className="font-mono text-xs text-muted-foreground">{r.sku}</td><td className="font-semibold">{r.qtyOnHand}</td><td className="text-muted-foreground">{r.lowThreshold}</td><td><StockBadge status={r.stockStatus} /></td>
                  <td className="text-right"><Button size="sm" variant="outline" onClick={() => setEdit(r)}>Adjust</Button></td>
                </tr>
              ))}
            </DataTable>
            <Pagination page={d.meta.page} totalPages={d.meta.totalPages} onChange={setInvPage} />
            <AdjustDialog row={edit === "open" ? null : edit} rows={allProducts.data ?? d.data} open={edit !== null} onOpenChange={(o) => !o && setEdit(null)} />
          </>
        )}
      </QueryBoundary>
      <h2 className="mb-3 mt-10 text-lg font-bold">Transaction ledger</h2>
      <QueryBoundary q={ledger} skeleton={<AdminLedgerSkeleton />} isEmpty={(d) => d.data.length === 0} empty={<EmptyState title="No stock movements yet" description="Receipts, orders and adjustments will appear here." />}>
        {(d) => (
          <>
          <DataTable head={["When", "Type", "Product", "Qty", "Reason"]}>
            {d.data.map((t) => (
              <tr key={t.id}>
                <td className="text-muted-foreground">{fmtDate(t.at)}</td><td><Badge tone={t.qty > 0 ? "success" : "warning"}>{t.type}</Badge></td><td>{t.productName}</td>
                <td className="font-semibold">{t.qty > 0 ? `+${t.qty}` : t.qty}</td><td className="text-muted-foreground">{t.reason}</td>
              </tr>
            ))}
          </DataTable>
          <Pagination page={d.meta.page} totalPages={d.meta.totalPages} onChange={setLedgerPage} />
          </>
        )}
      </QueryBoundary>
    </>
  );
}
