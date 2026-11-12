"use client";
import { Reveal } from "@/components/shared/reveal";
import { useState } from "react";
import Link from "next/link";
import { ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PageHero } from "@/components/shared/page-hero";
import { ProductImage } from "@/components/shared/product-image";
import { QtyStepper } from "@/components/shared/qty-stepper";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { routes } from "@/lib/routes";
import { money } from "@/lib/utils";
import { useCart, useClearCart, useSetCartQty } from "@/services/cart";
import { CartSkeleton } from "@/components/shared/skeletons";
import { CartSuggestions } from "@/components/shared/cart-suggestions";

export default function CartPage() {
  const cart = useCart();
  const setQty = useSetCartQty();
  const clear = useClearCart();
  const [confirm, setConfirm] = useState(false);
  const count = (cart.data ?? []).reduce((a, l) => a + l.qty, 0);
  return (
    <>
      <PageHero title="Shopping Cart" crumbs={[{ label: "Cart" }]}>{count > 0 && <p className="text-sm text-muted-foreground">{count} item{count > 1 ? "s" : ""} in your cart</p>}</PageHero>
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-5 sm:pt-8">
        <QueryBoundary q={cart} skeleton={<CartSkeleton />} isEmpty={(d) => d.length === 0} empty={<EmptyState icon={ShoppingCart} title="Your cart is empty" description="Looks like you haven’t added anything yet." action={<Button asChild><Link href={routes.shop}>Start shopping</Link></Button>} />}>
          {(lines) => {
            const subtotal = lines.reduce((a, l) => a + l.lineTotal, 0);
            const bad = lines.some((l) => l.qty > Math.min(l.product.qtyOnHand, l.product.maxQty));
            return (
              <>
              <div className="grid items-start gap-5 sm:gap-7 lg:grid-cols-[1fr_340px]">
                <ul className="divide-y divide-border rounded-2xl border border-border bg-card px-3 sm:px-5">
                  {lines.map((l, i) => {
                    const lim = Math.min(l.product.qtyOnHand, l.product.maxQty);
                    return (
                      <Reveal as="li" key={l.product.id} variant="up" delay={Math.min(i, 6) * 45} className="grid grid-cols-[64px_1fr] gap-3 py-4 !border-0 sm:grid-cols-[88px_1fr] sm:gap-4">
                        <Link href={routes.product(l.product.id)}><ProductImage src={l.product.image} alt={l.product.name} className="h-16 border border-border sm:h-22" size={80} /></Link>
                        <div className="min-w-0 space-y-2">
                          <div className="flex items-start justify-between gap-2 sm:gap-3">
                            <Link href={routes.product(l.product.id)} className="text-sm font-semibold hover:text-primary sm:text-base">{l.product.name}</Link>
                            <button className="shrink-0 text-xs font-semibold text-destructive underline" aria-label={`Remove ${l.product.name}`} onClick={() => setQty.mutate({ productId: l.product.id, qty: 0 })}>Remove</button>
                          </div>
                          <p className="text-xs text-muted-foreground">{money(l.product.price)} /{l.product.unit} · {l.product.categoryName}</p>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <QtyStepper label={l.product.name} value={l.qty} max={lim} disabled={setQty.isPending} onChange={(n) => setQty.mutate({ productId: l.product.id, qty: n })} />
                            <b className="text-sm sm:text-base">{money(l.lineTotal)}</b>
                          </div>
                          {l.qty > lim && <p className="text-xs font-semibold text-destructive">{lim ? `Only ${lim} available. Please reduce the quantity.` : "No longer available. Please remove it."}</p>}
                        </div>
                      </Reveal>
                    );
                  })}
                </ul>
                <Reveal as="aside" variant="right" delay={80} className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5 lg:sticky lg:top-4">
                  <h2 className="text-lg font-bold">Order Summary</h2>
                  <div className="flex justify-between text-sm"><span>Subtotal ({count} item{count > 1 ? "s" : ""})</span><b>{money(subtotal)}</b></div>
                  <div className="flex justify-between text-sm"><span>Shipping</span><b>$0.00</b></div>
                  <div className="flex justify-between border-t border-border pt-3 text-lg"><b>Total</b><b className="text-primary">{money(subtotal)}</b></div>
                  <Button asChild size="lg" className={bad ? "pointer-events-none w-full opacity-50" : "w-full"}><Link href={routes.checkout} aria-disabled={bad}>Proceed to checkout</Link></Button>
                  {bad && <p className="text-xs font-semibold text-destructive">Fix the items marked above to continue.</p>}
                  <Button asChild variant="outline" className="w-full"><Link href={routes.shop}>Continue shopping</Link></Button>
                  <button className="mx-auto flex items-center gap-1 text-xs font-semibold text-destructive underline" onClick={() => setConfirm(true)}><Trash2 className="size-3" />Clear cart</button>
                  <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">Stock is checked when you place your order. You’ll then have 5 minutes to pay.</p>
                </Reveal>
              </div>
              <CartSuggestions cartProductIds={lines.map((l) => l.product.id)} />
              </>
            );
          }}
        </QueryBoundary>
      </div>
      <ConfirmDialog open={confirm} onOpenChange={setConfirm} title="Clear your cart?" description="All items will be removed from your cart." confirmLabel="Clear cart" loading={clear.isPending} onConfirm={async () => { await clear.mutateAsync(); setConfirm(false); toast("Cart cleared"); }} />
    </>
  );
}
