"use client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/networking/client";
import { useAuthStore } from "@/stores/auth-store";
import { useAuthReady } from "@/hooks/use-auth-ready";

export function useLogin() {
  const login = useAuthStore((s) => s.login);
  return useMutation({
    mutationFn: (v: { email: string; password: string }) => api.login(v.email, v.password),
    onSuccess: (r) => login(r.token, r.user),
    meta: { silent: true },
  });
}
export function useRegister() {
  // Sign-up does not sign anyone in: the email has to be verified first.
  return useMutation({
    mutationFn: api.register,
    meta: { silent: true },
  });
}
export function useVerifyEmail() {
  const login = useAuthStore((s) => s.login);
  return useMutation({
    mutationFn: api.verifyEmail,
    onSuccess: (r) => login(r.token, r.user),
    meta: { silent: true },
  });
}
export const useResendVerification = () => useMutation({ mutationFn: api.resendVerification, meta: { silent: true } });
export const useForgotPassword = () => useMutation({ mutationFn: api.forgotPassword, meta: { silent: true } });
export const useResetPassword = () => useMutation({ mutationFn: api.resetPassword, meta: { silent: true } });
export function useUpdateProfile() {
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({ mutationFn: api.updateProfile, onSuccess: (u) => setUser(u) });
}

export function useAddresses() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  return useQuery({
    queryKey: ["addresses", user?.id],
    queryFn: api.listAddresses,
    enabled: !!token && !!user && user.role === "CUSTOMER",
    retry: 1,
  });
}
function useAddressMutation<V>(fn: (v: V) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["addresses"] });
      qc.invalidateQueries({ queryKey: ["customer-addresses"] });
    },
  });
}
export const useSaveAddress = () => useAddressMutation(api.saveAddress);
export const useSetDefaultAddress = () => useAddressMutation(api.setDefaultAddress);
export const useDeleteAddress = () => useAddressMutation(api.deleteAddress);

/* admin */
export const useCustomers = (p: { q?: string; page?: number }) => {
  const ready = useAuthReady();
  return useQuery({ queryKey: ["customers", p], queryFn: () => api.listCustomers(p), placeholderData: keepPreviousData, enabled: ready });
};
export function useSetCustomerActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; active: boolean }) => api.setCustomerActive(v.id, v.active),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

/** Admin: addresses for one customer */
export function useCustomerAddresses(customerId: string | null) {
  const ready = useAuthReady();
  return useQuery({
    queryKey: ["customer-addresses", customerId],
    queryFn: () => api.listCustomerAddresses(customerId!),
    enabled: ready && !!customerId,
  });
}
