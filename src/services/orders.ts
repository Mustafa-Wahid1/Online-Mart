"use client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/networking/client";
import { useAuthStore } from "@/stores/auth-store";
import { useAuthReady } from "@/hooks/use-auth-ready";
import type { Order, OrderStatus } from "@/types";
import type { OrderGroup } from "@/lib/networking/client";

export type { OrderGroup };
export { nextStatus } from "@/lib/networking/client";

const useUid = () => useAuthStore((s) => s.user?.id);
/** While an order is waiting for payment or a refund, poll so timers/statuses update. */
const live = (o?: Order) => (o && (o.status === "PENDING" || o.status === "REFUND_PENDING") ? 1000 : false);

export const useMyOrders = (p: { group?: OrderGroup; page?: number }) => {
  const id = useUid();
  return useQuery({
    queryKey: ["orders", id, p],
    queryFn: () => api.listMyOrders(p),
    enabled: !!id,
    placeholderData: keepPreviousData,
    refetchInterval: (q) => (q.state.data?.data.some((o) => live(o)) ? 3000 : false),
  });
};
export const useMyOrder = (orderId: string) => {
  const id = useUid();
  return useQuery({
    queryKey: ["order", id, orderId],
    queryFn: () => api.getMyOrder(orderId),
    enabled: !!id,
    refetchInterval: (q) => live(q.state.data),
  });
};
function useOrderMutation<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries() });
}
export const useCreateOrder = () => useOrderMutation(api.createOrder);
export const useCancelOrder = () =>
  useOrderMutation((v: { id: string; reason: string; note?: string }) => api.cancelMyOrder(v.id, v));
export const usePayOrder = () =>
  useOrderMutation((v: { id: string; card: string }) => api.payOrder(v.id, v.card));
export const useMockCompletePayment = () =>
  useOrderMutation((paymentId: string) => api.mockCompletePayment(paymentId));

/* admin */
export const useAdminOrders = (p: { status?: OrderStatus | "ALL"; q?: string; page?: number }) => {
  const ready = useAuthReady();
  return useQuery({
    queryKey: ["admin-orders", p],
    queryFn: () => api.adminListOrders(p),
    placeholderData: keepPreviousData,
    enabled: ready,
  });
};
export const useAdminOrder = (id: string) => {
  const ready = useAuthReady();
  return useQuery({
    queryKey: ["admin-order", id],
    queryFn: () => api.adminGetOrder(id),
    refetchInterval: (q) => live(q.state.data),
    enabled: ready,
  });
};
export const useAdvanceOrder = () => useOrderMutation(api.adminAdvance);
export const useAdminCancelOrder = () =>
  useOrderMutation((v: { id: string; reason: string }) => api.adminCancelOrder(v.id, v.reason));
