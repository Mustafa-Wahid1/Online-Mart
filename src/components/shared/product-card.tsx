"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Heart, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StockBadge } from "@/components/shared/badges";
import { ProductImage } from "@/components/shared/product-image";
import { QtyStepper } from "@/components/shared/qty-stepper";
import { errMsg } from "@/lib/api-error";
import { routes } from "@/lib/routes";
import { money } from "@/lib/utils";
import { useAddToCart, useCart, useSetCartQty } from "@/services/cart";
import { useAddToWishlist, useRemoveWishlistByProduct, useIsInWishlist } from "@/services/wishlist";
import { useAuthStore } from "@/stores/auth-store";
import type { ProductView } from "@/types";
import { cn } from "@/lib/utils";

export function ProductCard({ p }: { p: ProductView }) {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const path = usePathname();
  const add = useAddToCart();
  const cart = useCart();
  const setQty = useSetCartQty();
  const addWish = useAddToWishlist();
  const removeWish = useRemoveWishlistByProduct();
  const isFav = useIsInWishlist(p.id);

  const onAdd = async () => {
    if (!user) return router.push(`${routes.login}?next=${encodeURIComponent(path)}`);
    try {
      await add.mutateAsync({ productId: p.id });
      toast.success(`${p.name} added to cart`);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  /** Quantity of this product already in the cart (0 = not added yet). */
  const inCart = cart.data?.find((l) => l.product.id === p.id)?.qty ?? 0;
  const limit = Math.min(p.qtyOnHand, p.maxQty);
  const busy = add.isPending || setQty.isPending;

  const onChangeQty = async (n: number) => {
    try {
      await setQty.mutateAsync({ productId: p.id, qty: n });
      if (n === 0) toast(`${p.name} removed from cart`);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const onToggleWish = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return router.push(`${routes.login}?next=${encodeURIComponent(path)}`);
    try {
      if (isFav) {
        await removeWish.mutateAsync(p.id);
        toast.success(`${p.name} removed from wishlist`);
      } else {
        await addWish.mutateAsync(p.id);
        toast.success(`${p.name} added to wishlist`);
      }
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <article className={cn(
        "card-lift relative flex h-full flex-col gap-2 rounded-2xl border bg-card p-4 transition-colors",
        inCart > 0 ? "border-primary ring-2 ring-primary/20" : "border-border",
      )}
    >
      {inCart > 0 && (
        <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground shadow-sm">
          <Check className="size-3" />
          {inCart} in cart
        </span>
      )}
      <button
        onClick={onToggleWish}
        aria-label={isFav ? "Remove from wishlist" : "Add to wishlist"}
        className={cn(
          "absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-full bg-background/80 backdrop-blur border border-border transition-colors hover:bg-background",
          isFav && "border-destructive text-destructive"
        )}
        disabled={addWish.isPending || removeWish.isPending}
      >
        <Heart className={cn("size-4", isFav && "fill-current")} />
      </button>
      <Link href={routes.product(p.id)} aria-label={p.name} className="img-zoom block">
        <ProductImage src={p.image} alt={p.name} className="h-32" />
      </Link>
      <span className="text-xs text-muted-foreground">{p.categoryName}</span>
      <Link href={routes.product(p.id)} className="font-semibold leading-tight hover:text-primary">
        {p.name}
      </Link>
      <p className="text-lg font-bold">
        {money(p.price)} <span className="text-xs font-normal text-muted-foreground">/{p.unit}</span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <StockBadge status={p.stockStatus} />
        {p.qtyOnHand > 0 && <span className="text-xs text-muted-foreground">{p.qtyOnHand} left</span>}
      </div>
      {p.qtyOnHand === 0 ? (
        <Button size="sm" className="mt-auto" disabled>
          Out of stock
        </Button>
      ) : inCart > 0 ? (
        <div className="mt-auto space-y-1.5">
          <QtyStepper
            label={p.name}
            value={inCart}
            max={Math.max(1, limit)}
            disabled={busy}
            onChange={onChangeQty}
            className="w-full justify-between"
          />
          <p className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{inCart >= limit ? "Limit reached" : `Up to ${limit}`}</span>
            <b className="text-foreground">{money(p.price * inCart)}</b>
          </p>
        </div>
      ) : (
        <Button size="sm" className="mt-auto" onClick={onAdd} disabled={busy}>
          <ShoppingCart className="size-4" />
          Add to cart
        </Button>
      )}
    </article>
  );
}
