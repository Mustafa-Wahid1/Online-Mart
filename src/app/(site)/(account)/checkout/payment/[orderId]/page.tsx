"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/shared/field";
import { Reveal } from "@/components/shared/reveal";
import { useNow } from "@/components/shared/countdown";
import { PageHero } from "@/components/shared/page-hero";
import { QueryBoundary } from "@/components/shared/states";
import { PAYMENT_WINDOW_MS } from "@/lib/constants";
import { errMsg } from "@/lib/api-error";
import { routes } from "@/lib/routes";
import { cn, fmtDate, fmtTime, money, mmss } from "@/lib/utils";
import { paymentSchema, type PaymentForm } from "@/modules/zod";
import {
  useMyOrder,
  usePayOrder,
} from "@/services/orders";
import { useAuthStore } from "@/stores/auth-store";
import type { Order } from "@/types";
import { PaymentSkeleton } from "@/components/shared/skeletons";

const fmtNum = (s: string) => s.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
const fmtExp = (s: string) => {
  const d = s.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};
const TEST_CARDS = [
  ["Success", "4242 4242 4242 4242"],
  ["Declined", "4000 0000 0000 0002"],
  ["Insufficient funds", "4000 0000 0000 9995"],
] as const;

function OrderLines({ o }: { o: Order }) {
  return (
    <>
      {o.items.map((i) => (
        <div key={i.productId} className="flex justify-between text-sm">
          <span>
            {i.name} × {i.qty}
          </span>
          <span>{money(i.price * i.qty)}</span>
        </div>
      ))}
      <div className="flex justify-between border-t border-border pt-3 text-lg">
        <b>Total</b>
        <b className="text-primary">{money(o.total)}</b>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
        {o.type === "DELIVERY" && (
          <>
            <dt className="text-muted-foreground">Delivery to</dt>
            <dd className="font-semibold">{o.address}</dd>
          </>
        )}
        <dt className="text-muted-foreground">{o.type === "DELIVERY" ? "Delivery time" : "Pickup time"}</dt>
        <dd className="font-semibold">{o.scheduledAt ? fmtDate(o.scheduledAt) : "—"}</dd>
      </dl>
    </>
  );
}

/* ---------- Card panel (mock / test gateway) ---------- */
function CardPanel({ order }: { order: Order }) {
  const user = useAuthStore((s) => s.user);
  const pay = usePayOrder();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PaymentForm>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      number: "4242 4242 4242 4242",
      name: user?.name ?? "",
      expiry: "12/28",
      cvc: "123",
    },
  });
  const v = watch();
  const num = register("number");
  const exp = register("expiry");
  const onSubmit = handleSubmit(async (f) => {
    setError("");
    try {
      await pay.mutateAsync({ id: order.id, card: f.number });
      toast.success("Payment received");
    } catch (e) {
      setError(errMsg(e));
    }
  });
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-bold">Pay with card</h2>
        <Badge tone="info">Test card</Badge>
      </div>
      <div
        aria-hidden
        className="flex aspect-[1.65] max-w-sm flex-col justify-between rounded-2xl bg-gradient-to-br from-primary-hover to-primary p-5 text-primary-foreground shadow-lg"
      >
        <div className="flex justify-between text-xs opacity-85">
          <span>Test Bank</span>
          <b>VISA</b>
        </div>
        <div className="text-xl font-semibold tracking-[0.12em]">
          {(v.number.replace(/\s/g, "") + "•".repeat(16))
            .slice(0, 16)
            .replace(/(.{4})/g, "$1 ")
            .trim()}
        </div>
        <div className="flex justify-between text-xs">
          <span>{v.name.toUpperCase() || "NAME ON CARD"}</span>
          <span>{v.expiry || "MM/YY"}</span>
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">Test cards</p>
        <div className="flex flex-wrap gap-2">
          {TEST_CARDS.map(([l, n]) => (
            <button
              type="button"
              key={l}
              onClick={() => setValue("number", n, { shouldValidate: true })}
              className="rounded-full border border-border px-4 py-1.5 text-xs font-semibold hover:border-primary hover:text-primary"
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      {error && (
        <p
          role="alert"
          className="rounded-lg border-l-4 border-destructive bg-danger px-4 py-3 text-sm font-semibold text-danger-foreground"
        >
          {error} You can try again.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Card number" className="sm:col-span-2" error={errors.number?.message}>
          <Input
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={!!errors.number}
            {...num}
            onChange={(e) => {
              e.target.value = fmtNum(e.target.value);
              return num.onChange(e);
            }}
          />
        </Field>
        <Field label="Name on card" className="sm:col-span-2" error={errors.name?.message}>
          <Input autoComplete="off" aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field label="Expiry" error={errors.expiry?.message}>
          <Input
            inputMode="numeric"
            placeholder="MM/YY"
            aria-invalid={!!errors.expiry}
            {...exp}
            onChange={(e) => {
              e.target.value = fmtExp(e.target.value);
              return exp.onChange(e);
            }}
          />
        </Field>
        <Field label="CVC" error={errors.cvc?.message}>
          <Input inputMode="numeric" maxLength={3} aria-invalid={!!errors.cvc} {...register("cvc")} />
        </Field>
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pay.isPending}>
        {pay.isPending ? "Processing payment…" : `Pay ${money(order.total)}`}
      </Button>
    </form>
  );
}

function PayPanel({ order }: { order: Order }) {
  const left = new Date(order.payDeadline).getTime() - useNow();

  return (
    <div className="grid items-start gap-7 lg:grid-cols-[1fr_360px]">
      <Reveal variant="left" delay={40} className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <CardPanel order={order} />
      </Reveal>

      <Reveal as="aside" variant="right" delay={100} className="space-y-3 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-4">
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg px-4 py-3 text-sm",
            left < 60_000 ? "bg-danger text-danger-foreground" : "bg-warning text-warning-foreground",
          )}
        >
          <Clock className="size-5" />
          Time left to pay: <b>{mmss(left)}</b>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-border" aria-hidden>
          <div
            className={cn(
              "h-full transition-all duration-1000 ease-linear",
              left < 60_000 ? "bg-destructive" : "bg-primary",
            )}
            style={{ width: `${Math.max(0, Math.min(100, (left / PAYMENT_WINDOW_MS) * 100))}%` }}
          />
        </div>
        <h2 className="text-lg font-bold">{order.number}</h2>
        <OrderLines o={order} />
        <details className="text-xs">
          <summary className="cursor-pointer font-semibold text-muted-foreground">Gateway events</summary>
          <ul className="mt-2 space-y-1 rounded-lg bg-muted p-3 font-mono">
            {order.events?.map((e, i) => (
              <li key={i}>
                {fmtTime(e.at)} {e.text}
              </li>
            ))}
          </ul>
        </details>
      </Reveal>
    </div>
  );
}

function Result({ ok, o }: { ok: boolean; o: Order }) {
  const Icon = ok ? CheckCircle2 : XCircle;
  return (
    <Reveal variant="scale" className="mx-auto max-w-xl space-y-4 rounded-2xl border border-border bg-card p-8 text-center">
      <Icon className={cn("mx-auto size-16", ok ? "text-primary" : "text-destructive")} />
      <h2 className="text-2xl font-bold">{ok ? "Payment received" : "Order cancelled"}</h2>
      <p className="text-muted-foreground">
        {ok
          ? `${o.number} is confirmed. We will keep you updated.`
          : `${o.number} was cancelled${
              o.cancelReason === "PAYMENT_TIMEOUT"
                ? " because the payment time expired. Your items were returned to stock."
                : "."
            }`}
      </p>
      <div className="space-y-3 text-left">
        <OrderLines o={o} />
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href={routes.order(o.id)}>View order</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={routes.shop}>Continue shopping</Link>
        </Button>
      </div>
    </Reveal>
  );
}

export default function PaymentPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const q = useMyOrder(orderId);
  return (
    <>
      <PageHero
        title="Payment"
        crumbs={[
          { label: "Cart", href: routes.cart },
          { label: "Checkout", href: routes.checkout },
          { label: "Payment" },
        ]}
      />
      <div className="mx-auto max-w-6xl px-5 pt-8">
        <QueryBoundary q={q} skeleton={<PaymentSkeleton />}>
          {(o) =>
            o.status === "PENDING" ? (
              <PayPanel order={o} />
            ) : o.status === "CANCELLED" || o.status === "REFUND_PENDING" ? (
              <Result ok={false} o={o} />
            ) : (
              <Result ok o={o} />
            )
          }
        </QueryBoundary>
      </div>
    </>
  );
}
