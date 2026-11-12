"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PackageOpen, RotateCcw } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { Field } from "@/components/shared/field";
import { Reveal } from "@/components/shared/reveal";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { AuthGuard } from "@/components/shared/auth-guard";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { returnSchema, type ReturnForm } from "@/modules/zod";
import {
  createReturnRequest,
  listEligibleReturnOrders,
  listMyReturns,
  type EligibleOrder,
  type ReturnReason,
} from "@/lib/networking/client";
import { errMsg } from "@/lib/api-error";
import { cn } from "@/lib/utils";

const REASONS: { value: ReturnReason; label: string }[] = [
  { value: "DAMAGED", label: "Item arrived damaged" },
  { value: "WRONG_ITEM", label: "Wrong item received" },
  { value: "NOT_AS_DESCRIBED", label: "Not as described" },
  { value: "QUALITY_ISSUE", label: "Quality issue" },
  { value: "CHANGED_MIND", label: "Changed my mind" },
  { value: "OTHER", label: "Other" },
];

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-500/15 text-amber-700",
  APPROVED: "bg-primary/15 text-primary",
  REJECTED: "bg-destructive/15 text-destructive",
  COMPLETED: "bg-emerald-500/15 text-emerald-700",
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  COMPLETED: "Completed",
};

function ReturnsContent() {
  const qc = useQueryClient();
  const [selectedOrder, setSelectedOrder] = useState<EligibleOrder | null>(null);

  const eligible = useQuery({
    queryKey: ["returns", "eligible"],
    queryFn: listEligibleReturnOrders,
  });
  const history = useQuery({
    queryKey: ["returns", "my"],
    queryFn: listMyReturns,
  });

  const form = useForm<ReturnForm>({
    resolver: zodResolver(returnSchema),
    defaultValues: { orderId: "", reason: "DAMAGED", comments: "", itemProductIds: [] },
  });

  const mutation = useMutation({
    mutationFn: createReturnRequest,
    onSuccess: () => {
      toast.success("Return request submitted");
      form.reset({ orderId: "", reason: "DAMAGED", comments: "", itemProductIds: [] });
      setSelectedOrder(null);
      qc.invalidateQueries({ queryKey: ["returns"] });
    },
    onError: (e) => toast.error("Could not submit return", { description: errMsg(e) }),
  });

  const itemIds = form.watch("itemProductIds") || [];

  const onPickOrder = (order: EligibleOrder) => {
    setSelectedOrder(order);
    form.setValue("orderId", order.id, { shouldValidate: true });
    form.setValue("itemProductIds", [], { shouldValidate: true });
  };

  const toggleItem = (productId: string) => {
    const set = new Set(itemIds);
    if (set.has(productId)) set.delete(productId);
    else set.add(productId);
    form.setValue("itemProductIds", Array.from(set), { shouldValidate: true });
  };

  const onSubmit = (values: ReturnForm) => {
    mutation.mutate({
      orderId: values.orderId,
      reason: values.reason,
      comments: values.comments || undefined,
      itemProductIds: values.itemProductIds,
    });
  };

  const eligibleList = useMemo(() => eligible.data ?? [], [eligible.data]);

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-5">
      <Reveal variant="up">
        <Card>
          <CardTitle className="mb-1">Request a return</CardTitle>
          <p className="mb-4 text-sm text-muted-foreground">
            Only delivered orders within the 14-day return window are listed. Select an order, choose items, and tell us why.
          </p>

          {eligible.isLoading && (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          )}
          {eligible.isError && <ErrorState error={eligible.error} onRetry={() => eligible.refetch()} />}
          {!eligible.isLoading && !eligible.isError && eligibleList.length === 0 && (
            <EmptyState
              icon={PackageOpen}
              title="No eligible orders"
              description="Once an order is delivered, you can request a return here within 14 days."
            />
          )}

          {eligibleList.length > 0 && (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
              <div>
                <p className="mb-2 text-sm font-semibold">Select order</p>
                <ul className="grid gap-2">
                  {eligibleList.map((o) => (
                    <li key={o.id}>
                      <button
                        type="button"
                        onClick={() => onPickOrder(o)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition",
                          selectedOrder?.id === o.id ? "border-primary bg-primary/5" : "border-border hover:bg-muted/40"
                        )}
                      >
                        <span className="font-semibold">{o.orderNumber}</span>
                        <span className="text-muted-foreground">£{o.total}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                {form.formState.errors.orderId && (
                  <p className="mt-1 text-xs font-medium text-destructive">{form.formState.errors.orderId.message}</p>
                )}
              </div>

              {selectedOrder && (
                <>
                  <div>
                    <p className="mb-2 text-sm font-semibold">Items to return</p>
                    <ul className="space-y-2">
                      {selectedOrder.items.map((item) => {
                        const checked = itemIds.includes(item.productId);
                        return (
                          <li key={item.productId}>
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border px-3 py-2.5 text-sm hover:bg-muted/40">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleItem(item.productId)}
                                className="size-4 accent-[hsl(var(--primary))]"
                              />
                              <span className="flex-1">
                                {item.name} <span className="text-muted-foreground">× {item.quantity}</span>
                              </span>
                              <span className="text-muted-foreground">£{item.unitPrice}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                    {form.formState.errors.itemProductIds && (
                      <p className="mt-1 text-xs font-medium text-destructive">
                        {form.formState.errors.itemProductIds.message as string}
                      </p>
                    )}
                  </div>

                  <Field label="Reason" error={form.formState.errors.reason?.message}>
                    <Select {...form.register("reason")}>
                      {REASONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </Select>
                  </Field>

                  <Field label="Additional comments (optional)" error={form.formState.errors.comments?.message}>
                    <Textarea rows={4} placeholder="Anything else we should know?" {...form.register("comments")} />
                  </Field>

                  <div className="flex justify-end">
                    <Button type="submit" loading={mutation.isPending} loadingText="Submitting…">
                      Submit return request
                    </Button>
                  </div>
                </>
              )}
            </form>
          )}
        </Card>
      </Reveal>

      <Reveal variant="up" delay={60}>
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Return history</h2>
          {history.isLoading && <Skeleton className="h-24 w-full rounded-2xl" />}
          {history.isError && <ErrorState error={history.error} onRetry={() => history.refetch()} />}
          {!history.isLoading && !history.isError && (history.data?.length ?? 0) === 0 && (
            <EmptyState icon={RotateCcw} title="No return requests yet" description="Your submitted returns will appear here." />
          )}
          <ul className="space-y-3">
            {(history.data ?? []).map((r) => (
              <li key={r.id}>
                <Card className="space-y-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold">{r.orderNumber}</p>
                      <p className="text-sm text-muted-foreground">
                        {r.reasonLabel} · {r.items.length} item{r.items.length === 1 ? "" : "s"}
                      </p>
                      <p className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleString()}</p>
                    </div>
                    <span className={cn("inline-flex w-fit rounded-full px-3 py-1 text-xs font-bold", STATUS_STYLE[r.status] || "bg-muted")}>
                      {STATUS_LABEL[r.status] ?? r.status}
                    </span>
                  </div>
                  {(r.adminNotes?.trim() || r.status === "REJECTED") && (
                    <div
                      className={cn(
                        "rounded-xl border p-3 text-sm",
                        r.status === "REJECTED" ? "border-destructive/30 bg-danger/40" : "border-border bg-muted/50",
                      )}
                    >
                      <p className="mb-1 text-xs font-semibold text-muted-foreground">
                        {r.status === "REJECTED" ? "Why your return was rejected" : "Message from the store"}
                      </p>
                      <p className="whitespace-pre-wrap break-words">
                        {r.adminNotes?.trim() || "No reason was given. Please contact us if you have questions."}
                      </p>
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </section>
      </Reveal>
    </div>
  );
}

export default function ReturnsPage() {
  return (
    <>
      <PageHero title="Returns & refunds" crumbs={[{ label: "Returns" }]} />
      <AuthGuard role="CUSTOMER">
        <ReturnsContent />
      </AuthGuard>
    </>
  );
}
