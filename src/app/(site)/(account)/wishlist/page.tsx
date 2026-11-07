"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/shared/page-hero";
import { ProductImage } from "@/components/shared/product-image";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { errMsg } from "@/lib/api-error";
import { routes } from "@/lib/routes";
import { money } from "@/lib/utils";
import { toPence } from "@/lib/networking/mappers";
import { useAddToCart } from "@/services/cart";
import { useWishlist, useRemoveFromWishlist, useClearWishlist } from "@/services/wishlist";
import { WishlistSkeleton } from "@/components/shared/skeletons";

export default function WishlistPage() {
  const router = useRouter();
  const wishlist = useWishlist();
  const remove = useRemoveFromWishlist();
  const clear = useClearWishlist();
  const addToCart = useAddToCart();

  const items = wishlist.data?.items ?? [];

  const onRemove = async (itemId: string, name: string) => {
    try {
      await remove.mutateAsync(itemId);
      toast.success(`${name} removed from wishlist`);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const onMoveToCart = async (itemId: string, productId: string, name: string) => {
    try {
      await addToCart.mutateAsync({ productId });
      await remove.mutateAsync(itemId);
      toast.success(`${name} moved to cart`);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const onClear = async () => {
    try {
      await clear.mutateAsync(undefined);
      toast.success("Wishlist cleared");
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <>
      <PageHero title="My Wishlist" crumbs={[{ label: "Account" }]} />
      <div className="mx-auto max-w-4xl px-5 py-8">
        <QueryBoundary q={wishlist} skeleton={<WishlistSkeleton />}>
          {() =>
            items.length === 0 ? (
              <EmptyState
                icon={Heart}
                title="Your wishlist is empty"
                description="Save products you like and come back to them later."
                action={
                  <Button asChild>
                    <Link href={routes.shop}>Browse products</Link>
                  </Button>
                }
              />
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">{items.length} item{items.length !== 1 ? "s" : ""}</p>
                  <Button variant="outline" size="sm" onClick={onClear} disabled={clear.isPending}>
                    Clear all
                  </Button>
                </div>
                <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
                  {items.map((item) => {
                    const p = item.product;
                    if (!p) return null;
                    const price = toPence(p.price);
                    const inStock = (item.inventory?.qtyOnHand ?? 0) > 0;
                    return (
                      <li key={item.id} className="flex gap-4 p-4">
                        <Link href={routes.product(p.id)} className="shrink-0">
                          <ProductImage src={p.imageUrl} alt={p.name} className="h-20 w-20 rounded-xl" />
                        </Link>
                        <div className="flex flex-1 flex-col gap-1 min-w-0">
                          <Link href={routes.product(p.id)} className="font-semibold leading-tight hover:text-primary truncate">
                            {p.name}
                          </Link>
                          <p className="text-sm text-muted-foreground">{p.sku}</p>
                          <p className="font-bold">{money(price)} <span className="text-xs font-normal text-muted-foreground">/{p.unit}</span></p>
                          {!inStock && <span className="text-xs text-destructive">Out of stock</span>}
                        </div>
                        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={!inStock || addToCart.isPending}
                            onClick={() => onMoveToCart(item.id, p.id, p.name)}
                          >
                            <ShoppingCart className="size-4 mr-1" />
                            Move
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => onRemove(item.id, p.name)}
                            disabled={remove.isPending}
                            aria-label="Remove from wishlist"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )
          }
        </QueryBoundary>
      </div>
    </>
  );
}
