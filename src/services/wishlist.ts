"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/networking/client";
import { useAuthStore } from "@/stores/auth-store";

export type WishlistItem = {
  id: string;
  productId: string;
  addedAt: string;
  product: {
    id: string;
    name: string;
    slug: string;
    sku: string;
    price: string;
    unit: string;
    isActive: boolean;
    imageUrl: string;
  } | null;
  inventory: { qtyOnHand: number; status: string } | null;
};

export function useWishlist() {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ["wishlist", user?.id],
    queryFn: async () => (await api.getWishlist()) as { items: WishlistItem[] },
    enabled: user?.role === "CUSTOMER",
  });
}

export const useWishlistCount = () => (useWishlist().data?.items ?? []).length;

export const useIsInWishlist = (productId: string) => {
  const { data } = useWishlist();
  return (data?.items ?? []).some((i) => i.productId === productId);
};

function useWishlistMutation<V>(fn: (v: V) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });
}

export const useAddToWishlist = () =>
  useWishlistMutation((productId: string) => api.addToWishlist(productId));

export const useRemoveFromWishlist = () =>
  useWishlistMutation((itemId: string) => api.removeFromWishlist(itemId));

export const useRemoveWishlistByProduct = () =>
  useWishlistMutation((productId: string) => api.removeWishlistByProduct(productId));

export const useClearWishlist = () => useWishlistMutation(() => api.clearWishlist());
