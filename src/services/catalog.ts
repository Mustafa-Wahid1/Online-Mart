"use client";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/networking/client";
import type { ProductQuery } from "@/lib/networking/client";
import { useAuthReady } from "@/hooks/use-auth-ready";

export type { ProductQuery };

/** Shop pages re-read stock this often, so counts drop as other customers order. */
const STOCK_REFRESH_MS = 15_000;

export const useProducts = (p: ProductQuery) =>
  useQuery({ queryKey: ["products", p], queryFn: () => api.listProducts(p), placeholderData: keepPreviousData, refetchInterval: STOCK_REFRESH_MS });
export const useProduct = (id: string) => useQuery({ queryKey: ["product", id], queryFn: () => api.getProduct(id), refetchInterval: STOCK_REFRESH_MS });
export const useCategories = () => useQuery({ queryKey: ["categories", "public"], queryFn: () => api.listCategories(false) });

/* admin */
export const useAdminCategories = () => {
  const ready = useAuthReady();
  return useQuery({ queryKey: ["categories", "admin"], queryFn: () => api.listCategories(true), enabled: ready });
};
export const useAdminProducts = (p: { q?: string; categoryId?: string; page?: number }) => {
  const ready = useAuthReady();
  return useQuery({
    queryKey: ["admin-products", p],
    queryFn: () => api.adminListProducts(p),
    placeholderData: keepPreviousData,
    enabled: ready,
  });
};
export const useInventory = (page = 1) => {
  const ready = useAuthReady();
  return useQuery({ queryKey: ["inventory", page], queryFn: () => api.listInventory({ page }), placeholderData: keepPreviousData, enabled: ready });
};
/** All products for the "Adjust stock" dropdown (not paginated). */
export const useInventoryAll = () => {
  const ready = useAuthReady();
  return useQuery({ queryKey: ["inventory-all"], queryFn: api.listAllInventory, enabled: ready });
};
export const useLedger = (page = 1) => {
  const ready = useAuthReady();
  return useQuery({ queryKey: ["ledger", page], queryFn: () => api.listLedger({ page, limit: 10 }), placeholderData: keepPreviousData, enabled: ready });
};

function useCatalogMutation<V, R>(fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries() });
}
export const useSaveCategory = () => useCatalogMutation(api.saveCategory);
export const useDeleteCategory = () => useCatalogMutation(api.deleteCategory);
export const useUploadCategoryImage = () =>
  useCatalogMutation((v: { categoryId: string; file: File }) => api.uploadCategoryImage(v.categoryId, v.file));
export const useUploadProductImage = () =>
  useCatalogMutation((v: { productId: string; file: File }) => api.uploadProductImageFor(v.productId, v.file));
export const useDeleteImage = () => useCatalogMutation((imageId: string) => api.deleteImage(imageId));
export const useSaveProduct = () => useCatalogMutation(api.saveProduct);
export const useSetProductActive = () =>
  useCatalogMutation((v: { id: string; active: boolean }) => api.setProductActive(v.id, v.active));
export const useDeleteProduct = () => useCatalogMutation(api.deleteProduct);
export const useAdjustStock = () => useCatalogMutation(api.adjustStock);
