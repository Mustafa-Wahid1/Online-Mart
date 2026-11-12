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
        "card-lift relative flex h-full flex-col gap-1.5 rounded-2xl border bg-card p-3 transition-colors sm:gap-2 sm:p-4",
        inCart > 0 ? "border-primary ring-2 ring-primary/20" : "border-border",
      )}
    >
      {inCart > 0 && (
        <span className="absolute left-2 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground shadow-sm sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[11px]">
          <Check className="size-3" />
          {inCart} in cart
        </span>
      )}
      <button
        onClick={onToggleWish}
        aria-label={isFav ? "Remove from wishlist" : "Add to wishlist"}
        className={cn(
          "absolute right-2 top-2 z-10 grid size-7 place-items-center rounded-full bg-background/80 backdrop-blur border border-border transition-colors hover:bg-background sm:right-3 sm:top-3 sm:size-8",
          isFav && "border-destructive text-destructive"
        )}
        disabled={addWish.isPending || removeWish.isPending}
      >
        <Heart className={cn("size-3.5 sm:size-4", isFav && "fill-current")} />
      </button>
      <Link href={routes.product(p.id)} aria-label={p.name} className="img-zoom block">
        <ProductImage src={p.image} alt={p.name} className="h-28 sm:h-32" />
      </Link>
      <span className="text-[11px] text-muted-foreground sm:text-xs">{p.categoryName}</span>
      <Link href={routes.product(p.id)} className="text-sm font-semibold leading-tight hover:text-primary sm:text-base">
        {p.name}
      </Link>
      <p className="text-base font-bold sm:text-lg">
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
