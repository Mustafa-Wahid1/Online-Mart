"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/networking/client";
import { useAuthStore } from "@/stores/auth-store";

export function useCart() {
  const user = useAuthStore((s) => s.user);
  return useQuery({
    queryKey: ["cart", user?.id],
    queryFn: api.getCart,
    enabled: user?.role === "CUSTOMER",
  });
}
export const useCartCount = () => (useCart().data ?? []).reduce((a, l) => a + l.qty, 0);

function useCartMutation<V>(fn: (v: V) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }) });
}
export const useAddToCart = () =>
  useCartMutation((v: { productId: string; by?: number }) => api.addToCart(v.productId, v.by ?? 1));
export const useSetCartQty = () =>
  useCartMutation((v: { productId: string; qty: number }) => api.setCartQty(v.productId, v.qty));
export const useClearCart = () => useCartMutation(() => api.clearCart());
