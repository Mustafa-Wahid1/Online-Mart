"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { PackageSearch } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { Field } from "@/components/shared/field";
import { Reveal } from "@/components/shared/reveal";
import { OrderTimeline } from "@/components/shared/order-timeline";
import { EmptyState } from "@/components/shared/states";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trackOrderSchema, type TrackOrderForm } from "@/modules/zod";
import { trackOrder, type TrackedOrder } from "@/lib/networking/client";
import { errMsg } from "@/lib/api-error";
import type { Order } from "@/types";
import { AuthGuard } from "@/components/shared/auth-guard";

function TrackOrderPageContent() {
  const [result, setResult] = useState<TrackedOrder | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TrackOrderForm>({
    resolver: zodResolver(trackOrderSchema),
    defaultValues: { orderId: "", email: "" },
  });

  const onSubmit = async (values: TrackOrderForm) => {
    setResult(null);
    try {
      const data = await trackOrder(values.orderId.trim(), values.email.trim());
      setResult(data);
    } catch (e) {
      toast.error("Order not found", { description: errMsg(e) });
    }
  };

  const timelineOrder: Pick<Order, "status" | "type"> | null = result
    ? {
        status: result.status as Order["status"],
        type: result.deliveryType === "PICKUP" ? "PICKUP" : "DELIVERY",
      }
    : null;

  return (
    <>
      <PageHero title="Track an order" crumbs={[{ label: "Track order" }]} />
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-5">
        <Reveal variant="up">
          <Card>
            <CardTitle className="mb-1">Find your order</CardTitle>
            <p className="mb-4 text-sm text-muted-foreground">
              Enter the order ID from your confirmation email and the email address used at checkout.
            </p>
            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
              <Field label="Order ID" error={errors.orderId?.message}>
                <Input placeholder="ORD-2026-000001" autoComplete="off" {...register("orderId")} />
              </Field>
              <Field label="Email" error={errors.email?.message}>
                <Input type="email" placeholder="you@example.com" autoComplete="email" {...register("email")} />
              </Field>
              <Button type="submit" loading={isSubmitting} loadingText="Searching…">
                Track order
              </Button>
            </form>
          </Card>
        </Reveal>

        {!result && !isSubmitting && (
          <EmptyState
            icon={PackageSearch}
            title="No order loaded yet"
            description="Submit the form above to see status and delivery details."
          />
        )}

        {result && (
          <Reveal variant="up">
            <Card className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Order</p>
                  <p className="text-lg font-bold text-primary">{result.orderNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Status</p>
                  <p className="font-bold">{result.status.replaceAll("_", " ")}</p>
                </div>
              </div>

              {timelineOrder && <OrderTimeline order={timelineOrder} />}

              <div>
                <p className="mb-2 text-sm font-bold">Items</p>
                <ul className="space-y-2 text-sm">
                  {result.items.map((item, i) => (
                    <li key={`${item.name}-${i}`} className="flex justify-between gap-3 border-b border-border/60 pb-2 last:border-0">
                      <span className="text-muted-foreground">
                        {item.name} × {item.quantity}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap justify-between gap-3 border-t border-border pt-3 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Total</p>
                  <p className="font-bold">£{result.total}</p>
                </div>
                {(result.estimatedDelivery || result.scheduledAt) && (
                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Scheduled</p>
                    <p className="font-bold">
                      {new Date(result.estimatedDelivery || result.scheduledAt || "").toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </Reveal>
        )}
      </div>
    </>
  );
}

export default function TrackOrderPage() {
  return (
    <AuthGuard role="CUSTOMER">
      <TrackOrderPageContent />
    </AuthGuard>
  );
}
