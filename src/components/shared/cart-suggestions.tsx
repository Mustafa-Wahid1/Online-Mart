"use client";
import { useRef } from "react";
import { ProductCard } from "@/components/shared/product-card";
import { ProductGridSkeleton, QueryBoundary } from "@/components/shared/states";
import { Reveal } from "@/components/shared/reveal";
import { useProducts } from "@/services/catalog";

/**
 * "You may also like" for the cart page. The list is picked from the cart as it was
 * when the section first appeared, so a card does not vanish the moment it is added.
 * Cards show their own quantity stepper once added, and the Order Summary and the cart update live.
 */
export function CartSuggestions({ cartProductIds }: { cartProductIds: string[] }) {
  const initial = useRef(new Set(cartProductIds));
  const more = useProducts({ pageSize: 12 });
  return (
    <section className="mt-12" aria-labelledby="cart-more">
      <QueryBoundary q={more} skeleton={<ProductGridSkeleton n={4} />}>
        {(d) => {
          const items = d.data.filter((x) => !initial.current.has(x.id) && x.qtyOnHand > 0).slice(0, 4);
          if (items.length === 0) return null;
          return (
            <>
              <Reveal variant="up">
                <h2 id="cart-more" className="title-underline mb-6 text-center text-2xl font-semibold">You may also like</h2>
              </Reveal>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {items.map((x, i) => (
                  <Reveal key={x.id} variant="up" delay={i * 60}>
                    <ProductCard p={x} />
                  </Reveal>
                ))}
              </div>
            </>
          );
        }}
      </QueryBoundary>
    </section>
  );
}
