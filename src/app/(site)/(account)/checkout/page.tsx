"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShoppingCart, Store, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/shared/field";
import { Reveal } from "@/components/shared/reveal";
import { PageHero } from "@/components/shared/page-hero";
import { ProductImage } from "@/components/shared/product-image";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { SLOT_HOURS, SLOT_LEAD_MS } from "@/lib/constants";
import { routes } from "@/lib/routes";
import { cn, money, slotOptions } from "@/lib/utils";
import { checkoutSchema, type CheckoutForm } from "@/modules/zod";
import { useAddresses, useSaveAddress } from "@/services/account";
import { useCart } from "@/services/cart";
import { useCreateOrder } from "@/services/orders";
import { Card } from "@/components/ui/card";
import { CheckoutSkeleton, AddressOptionsSkeleton } from "@/components/shared/skeletons";

export default function CheckoutPage() {
  const router = useRouter();
  const cart = useCart();
  const addrs = useAddresses();
  const saveAddr = useSaveAddress();
  const create = useCreateOrder();
  const init = useRef(false);
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { type: "DELIVERY", addressId: "new", phone: "", houseNo: "", line: "", line2: "", landmark: "", city: "", county: "", postcode: "", saveAddress: false, scheduledAt: "" },
  });
  const type = watch("type"), addressId = watch("addressId"), scheduledAt = watch("scheduledAt");
  // Slots for today (while still bookable) and tomorrow. Only rendered after the cart loads, i.e. in the browser.
  const [slots] = useState(() => slotOptions(new Date(), SLOT_HOURS, SLOT_LEAD_MS));
  useEffect(() => {
    if (addrs.data && !init.current) { init.current = true; setValue("addressId", (addrs.data.find((a) => a.isDefault) ?? addrs.data[0])?.id ?? "new"); }
  }, [addrs.data, setValue]);
  const onSubmit = handleSubmit(async (v) => {
    if (v.type === "PICKUP") {
      const o = await create.mutateAsync({ type: "PICKUP", scheduledAt: v.scheduledAt });
      router.push(routes.payment(o.id));
      return;
    }
    if (v.addressId === "new") {
      const payload = {
        phone: v.phone,
        houseNo: v.houseNo,
        line: v.line,
        line2: v.line2,
        landmark: v.landmark,
        city: v.city,
        county: v.county,
        postcode: v.postcode,
      };
      let addressId: string | undefined;
      if (v.saveAddress) {
        const saved = await saveAddr.mutateAsync({ ...payload, isDefault: false });
        addressId = saved.id;
      }
      const o = await create.mutateAsync(
        addressId
          ? { type: "DELIVERY", addressId, scheduledAt: v.scheduledAt }
          : { type: "DELIVERY", address: payload, scheduledAt: v.scheduledAt },
      );
      router.push(routes.payment(o.id));
      return;
    }
    const o = await create.mutateAsync({ type: "DELIVERY", addressId: v.addressId, scheduledAt: v.scheduledAt });
    router.push(routes.payment(o.id));
  });
  const method = (t: "DELIVERY" | "PICKUP", Icon: typeof Truck, title: string, sub: string) => (
    <button type="button" aria-pressed={type === t} onClick={() => setValue("type", t, { shouldValidate: false })} className={cn("flex items-center gap-4 rounded-xl border-2 p-4 text-left transition-all hover:border-primary", type === t ? "border-primary bg-soft/60 ring-4 ring-ring/20" : "border-border")}>
      <Icon className="size-8 text-primary" /><span><b className="block text-sm">{title}</b><span className="text-xs text-muted-foreground">{sub}</span></span>
    </button>
  );
  const opt = (on: boolean) => cn("flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors hover:border-primary", on ? "border-primary bg-soft/60" : "border-border");
  return (
    <>
      <PageHero title="Checkout" crumbs={[{ label: "Cart", href: routes.cart }, { label: "Checkout" }]} />
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-5 sm:pt-8"><Reveal variant="up" delay={40}>
        <QueryBoundary q={cart} skeleton={<CheckoutSkeleton />} isEmpty={(d) => d.length === 0} empty={<EmptyState icon={ShoppingCart} title="Your cart is empty" description="Add some products before checking out." action={<Button asChild><Link href={routes.shop}>Start shopping</Link></Button>} />}>
          {(lines) => {
            const total = lines.reduce((a, l) => a + l.lineTotal, 0);
            const bad = lines.some((l) => l.qty > Math.min(l.product.qtyOnHand, l.product.maxQty));
            return (
              <form onSubmit={onSubmit} noValidate className="grid items-start gap-7 lg:grid-cols-[1fr_360px]">
                <div className="space-y-5">
                  <Card as="section" className="space-y-4">
                    <h2 className="font-bold">1. Delivery method</h2>
                    <div className="grid gap-3 sm:grid-cols-2">{method("DELIVERY", Truck, "Delivery", "To your door, free")}{method("PICKUP", Store, "Pickup", "Collect from our store")}</div>
                  </Card>
                  {type === "DELIVERY" && (
                  <Card as="section" className="space-y-3">
                    <h2 className="font-bold">2. Delivery address</h2>
                      <>
                        {addrs.isPending && <AddressOptionsSkeleton />}
                        {(addrs.data ?? []).map((a) => (
                          <label key={a.id} className={opt(addressId === a.id)}>
                            <input type="radio" value={a.id} className="mt-1 size-4 accent-primary" {...register("addressId")} />
                            <span className="text-sm">
                              <b>{a.houseNo ? `${a.houseNo}, ` : ""}{a.line}</b>
                              {a.isDefault && <span className="ml-2 rounded-full bg-success px-2 py-0.5 text-[10px] font-bold text-success-foreground">Default</span>}
                              <br />
                              <span className="text-muted-foreground">
                                {[a.line2, a.landmark ? `Near ${a.landmark}` : null, a.city, a.postcode].filter(Boolean).join(", ")}
                                {a.phone ? ` · ${a.phone}` : ""}
                              </span>
                            </span>
                          </label>
                        ))}
                        <label className={opt(addressId === "new")}><input type="radio" value="new" className="mt-1 size-4 accent-primary" {...register("addressId")} /><b className="text-sm">Use a new address</b></label>
                        {addressId === "new" && (
                          <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Phone for delivery (optional)" error={errors.phone?.message}>
                              <Input type="tel" placeholder="03xx xxxxxxx" aria-invalid={!!errors.phone} {...register("phone")} />
                            </Field>
                            <Field label="House / Plot / Flat no. (optional)" error={errors.houseNo?.message}>
                              <Input placeholder="e.g. 12-B" aria-invalid={!!errors.houseNo} {...register("houseNo")} />
                            </Field>
                            <Field label="Street / Mohalla / Area" className="sm:col-span-2" error={errors.line?.message}>
                              <Input aria-invalid={!!errors.line} {...register("line")} />
                            </Field>
                            <Field label="Sector / Block (optional)" error={errors.line2?.message}>
                              <Input aria-invalid={!!errors.line2} {...register("line2")} />
                            </Field>
                            <Field label="Landmark (optional)" error={errors.landmark?.message}>
                              <Input placeholder="Near mosque, park…" aria-invalid={!!errors.landmark} {...register("landmark")} />
                            </Field>
                            <Field label="City" error={errors.city?.message}>
                              <Input aria-invalid={!!errors.city} {...register("city")} />
                            </Field>
                            <Field label="Postcode / Area code" error={errors.postcode?.message}>
                              <Input aria-invalid={!!errors.postcode} {...register("postcode")} />
                            </Field>
                            <label className="flex items-center gap-2 text-sm sm:col-span-2">
                              <input type="checkbox" className="size-4 accent-primary" {...register("saveAddress")} />
                              Save to my address book
                            </label>
                          </div>
                        )}
                      </>
                  </Card>
                  )}
                  <Card as="section" className="space-y-4">
                    <h2 className="font-bold">{type === "DELIVERY" ? "3. Delivery time" : "2. Pickup time"}</h2>
                    <fieldset>
                      <legend className="sr-only">{type === "DELIVERY" ? "Delivery time" : "Pickup time"}</legend>
                      <div className="space-y-4">
                        {(["Today", "Tomorrow"] as const).map((day) => {
                          const list = slots.filter((x) => x.day === day);
                          if (!list.length) return null;
                          return (
                            <div key={day}>
                              <p className="mb-2 text-sm font-semibold text-muted-foreground">{day}</p>
                              <div className="flex flex-wrap gap-3">
                                {list.map((x) => (
                                  <label key={x.value} className={cn("cursor-pointer rounded-full border-2 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-primary has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-ring/30", scheduledAt === x.value ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                                    <input type="radio" value={x.value} className="sr-only" {...register("scheduledAt")} />{x.time}
                                  </label>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {errors.scheduledAt && <p role="alert" className="mt-3 text-xs font-medium text-destructive">{errors.scheduledAt.message}</p>}
                    </fieldset>
                  </Card>
                </div>
                <Card as="aside" className="space-y-3 lg:sticky lg:top-4">
                  <h2 className="text-lg font-bold">Order Summary</h2>
                  {lines.map((l) => (
                    <div key={l.product.id} className="flex items-center gap-3 text-sm">
                      <ProductImage src={l.product.image} alt="" className="size-12 shrink-0 border border-border" size={44} />
                      <span className="flex-1"><b>{l.product.name}</b><br /><span className="text-xs text-muted-foreground">{l.qty} × {money(l.product.price)}</span></span><b>{money(l.lineTotal)}</b>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-border pt-3 text-sm"><span>Shipping</span><b>$0.00</b></div>
                  <div className="flex justify-between text-lg"><b>Total</b><b className="text-primary">{money(total)}</b></div>
                  <Button type="submit" size="lg" className="w-full" disabled={create.isPending || bad}>{create.isPending ? "Placing order…" : "Place order"}</Button>
                  {bad && <p className="text-xs font-semibold text-destructive">Some items exceed available stock. <Link href={routes.cart} className="underline">Update your cart</Link>.</p>}
                  <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">After placing your order you’ll have 5 minutes to pay.</p>
                  <Link href={routes.cart} className="block text-center text-xs font-semibold text-destructive underline">Edit cart</Link>
                </Card>
              </form>
            );
          }}
        </QueryBoundary>
      </Reveal>
      </div>
    </>
  );
}
