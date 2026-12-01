"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/shared/page-hero";
import { Reveal } from "@/components/shared/reveal";
import { ProductCard } from "@/components/shared/product-card";
import { ProductGridSkeleton, QueryBoundary, PageSkeleton } from "@/components/shared/states";
import { ProductImage } from "@/components/shared/product-image";
import { QtyStepper } from "@/components/shared/qty-stepper";
import { StockBadge } from "@/components/shared/badges";
import { errMsg } from "@/lib/api-error";
import { routes } from "@/lib/routes";
import { cn, money } from "@/lib/utils";
import { useAddToCart, useCart } from "@/services/cart";
import { useProduct, useProducts } from "@/services/catalog";
import { useAuthStore } from "@/stores/auth-store";
import type { ProductView } from "@/types";

function Detail({ p }: { p: ProductView }) {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const path = usePathname();
  const cart = useCart();
  const add = useAddToCart();
  const [qty, setQty] = useState(Math.max(1, p.minQty));
  const [fav, setFav] = useState(false);
  const inCart = cart.data?.find((l) => l.product.id === p.id)?.qty ?? 0;
  const limit = Math.min(p.qtyOnHand, p.maxQty);
  const room = Math.max(0, limit - inCart);
  const onAdd = async () => {
    if (!user) return router.push(`${routes.login}?next=${encodeURIComponent(path)}`);
    try {
      await add.mutateAsync({ productId: p.id, by: qty });
      toast.success(`${qty} × ${p.name} added to cart`);
      setQty(Math.max(1, p.minQty));
      router.push(routes.cart);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };
  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 pt-6 sm:gap-10 sm:px-5 sm:pt-8 md:grid-cols-2">
      <Reveal variant="left" delay={40}>
        <div className="grid place-items-center rounded-2xl border border-border bg-photo p-4 img-zoom sm:rounded-3xl sm:p-6">
          {/* Square circle; image is kept inside its inscribed square so every photo fits, whatever its size or shape */}
          <div className="relative aspect-square w-full max-w-[26rem] rounded-full bg-[#edf3cf]">
            <ProductImage src={p.image} alt={p.name} size={300} className="absolute inset-[15%] rounded-none bg-transparent" />
          </div>
        </div>
      </Reveal>
      <Reveal variant="right" delay={100} className="space-y-4">
        <div className="space-y-3 sm:space-y-4">
          <span className="text-sm text-muted-foreground">{p.categoryName}</span>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{p.name}</h1>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-2xl font-bold text-primary sm:text-3xl">
              {money(p.price)}
              <small className="text-sm font-normal text-muted-foreground"> /{p.unit}</small>
            </span>
            <StockBadge status={p.stockStatus} />
          </div>
          <p className="text-muted-foreground">{p.description}</p>
          {p.stockStatus === "LOW_STOCK" && (
            <p className="rounded-lg bg-warning px-4 py-2 text-sm font-medium text-warning-foreground">
              Only {p.qtyOnHand} left in stock
            </p>
          )}
          <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 border-y border-border py-4 text-sm">
            <dt className="text-muted-foreground">SKU</dt>
            <dd className="font-semibold">{p.sku}</dd>
            <dt className="text-muted-foreground">Category</dt>
            <dd className="font-semibold">{p.categoryName}</dd>
            <dt className="text-muted-foreground">Order limit</dt>
            <dd className="font-semibold">
              Min {p.minQty} · Max {p.maxQty} per order
            </dd>
            <dt className="text-muted-foreground">Availability</dt>
            <dd className="font-semibold">{p.qtyOnHand} in stock</dd>
          </dl>
          {p.qtyOnHand > 0 ? (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <QtyStepper
                  label={p.name}
                  value={qty}
                  max={Math.max(1, room)}
                  onChange={(n) => setQty(Math.max(1, n))}
                  disabled={room === 0}
                />
                <Button size="lg" className="flex-1" onClick={onAdd} disabled={add.isPending || room === 0}>
                  {room === 0 ? "Limit reached" : `Add to cart · ${money(p.price * qty)}`}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-pressed={fav}
                  aria-label="Add to wishlist"
                  onClick={() => setFav((f) => !f)}
                  className={cn("size-12", fav && "border-destructive text-destructive")}
                >
                  <Heart className={cn("size-5", fav && "fill-current")} />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                {inCart ? `${inCart} already in your cart. ` : ""}
                You can order up to {limit}.
              </p>
            </>
          ) : (
            <Button size="lg" disabled>
              Out of stock
            </Button>
          )}
          <div className="flex items-center gap-3 rounded-xl border border-border bg-muted p-4 text-sm">
            <Truck className="size-6 text-primary" />
            <span>
              <b>Free delivery on every order.</b>
              <br />
              Choose delivery or pickup at checkout and pay within 5 minutes.
            </span>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

export function ProductClient({ productId }: { productId: string }) {
  const q = useProduct(productId);
  const related = useProducts({ pageSize: 5 });
  return (
    <>
      <PageHero
        title={q.data?.name ?? "Product"}
        crumbs={[
          { label: "Shop", href: routes.shop },
          ...(q.data ? [{ label: q.data.categoryName }] : []),
        ]}
      />
      <QueryBoundary q={q} skeleton={<PageSkeleton />}>
        {(p) => <Detail key={p.id} p={p} />}
      </QueryBoundary>
      <div className="mx-auto max-w-6xl px-5">
        <Reveal variant="up">
          <h2 className="title-underline mb-6 mt-14 text-center text-2xl font-semibold">You may also like</h2>
        </Reveal>
        <QueryBoundary q={related} skeleton={<ProductGridSkeleton n={4} />}>
          {(d) => (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {d.data
                .filter((x) => x.id !== productId)
                .slice(0, 4)
                .map((x, i) => (
                  <Reveal key={x.id} variant="up" delay={i * 60}>
                    <ProductCard p={x} />
                  </Reveal>
                ))}
            </div>
          )}
        </QueryBoundary>
        <p className="mt-6 text-center text-sm">
          <Link href={routes.shop} className="text-primary underline">
            Back to shop
          </Link>
        </p>
      </div>
    </>
  );
}
