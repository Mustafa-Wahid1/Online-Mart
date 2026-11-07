"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Select, Textarea } from "@/components/ui/input";
import { Field } from "@/components/shared/field";
import { CANCEL_REASONS } from "@/lib/constants";
import { money } from "@/lib/utils";
import { cancelSchema, type CancelForm } from "@/modules/zod";
import type { Order } from "@/types";

/** Used by the customer (reason required, note required for "Other") and by the admin. */
export function CancelOrderDialog({ order, open, onOpenChange, onSubmit, pending }: { order: Order; open: boolean; onOpenChange: (o: boolean) => void; onSubmit: (v: CancelForm) => Promise<unknown>; pending: boolean }) {
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<CancelForm>({ resolver: zodResolver(cancelSchema), defaultValues: { reason: "Changed my mind", note: "" } });
  const paid = order.paymentStatus === "PAID";
  const submit = handleSubmit(async (v) => {
    await onSubmit(v);
    toast.success(paid ? "Order cancelled. Your refund is on its way." : "Order cancelled");
    reset();
    onOpenChange(false);
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Cancel order {order.number}?</DialogTitle>
        <DialogDescription>{paid ? `Your payment of ${money(order.total)} will be refunded automatically.` : "No payment has been taken for this order."} Items return to stock.</DialogDescription>
        <form onSubmit={submit} noValidate className="mt-4 space-y-4">
          <Field label="Reason"><Select {...register("reason")}>{CANCEL_REASONS.map((r) => <option key={r}>{r}</option>)}</Select></Field>
          <Field label={`Note ${watch("reason") === "Other" ? "(required)" : "(optional)"}`} error={errors.note?.message}><Textarea rows={3} aria-invalid={!!errors.note} {...register("note")} /></Field>
          <div className="flex justify-end gap-3"><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Keep order</Button><Button type="submit" variant="destructive" disabled={pending}>{pending ? "Cancelling…" : "Confirm cancellation"}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
