/**
 * OnlineMart real API client — maps Express `/v1` endpoints to frontend domain types.
 */
import { request } from "@/lib/networking/request";
import {
  mapAddress,
  mapCartLine,
  mapCategory,
  mapInventoryRow,
  mapInventoryTx,
  mapOrder,
  mapPaged,
  mapProduct,
  mapProductView,
  mapUser,
  toPence,
} from "@/lib/networking/mappers";
import type {
  Address,
  CartLine,
  CategoryRow,
  InventoryRow,
  InventoryTx,
  Order,
  OrderStatus,
  Paged,
  ProductView,
  User,
} from "@/types";
import type { OrderStatus as OS } from "@/types";

/* ---------- shared query types (moved off mock) ---------- */
export type ProductQuery = {
  q?: string;
  categoryId?: string;
  min?: number;
  max?: number;
  inStock?: boolean;
  sort?: "featured" | "price_asc" | "price_desc" | "name";
  page?: number;
  pageSize?: number;
};

export type ProductInput = {
  id?: string;
  name: string;
  categoryId: string;
  price: number; // pence in UI forms
  unit: string;
  minQty: number;
  maxQty: number;
  active: boolean;
  description: string;
};

export type AddressInput = {
  id?: string;
  label?: string;
  phone?: string;
  houseNo?: string;
  line: string;
  line2?: string;
  landmark?: string;
  city: string;
  county?: string;
  postcode: string;
  isDefault: boolean;
};

export type OrderInput = {
  type: "DELIVERY" | "PICKUP";
  addressId?: string;
  address?: {
    phone?: string;
    houseNo?: string;
    line: string;
    line2?: string;
    landmark?: string;
    city: string;
    county?: string;
    postcode: string;
  };
  saveAddress?: boolean;
  /** ISO string of the chosen slot — required for DELIVERY and PICKUP. */
  scheduledAt: string;
};

export type OrderGroup = "all" | "active" | "delivered" | "cancelled";

export const nextStatus = (o: Pick<Order, "status" | "type">): OrderStatus | null =>
  (
    {
      CONFIRMED: "PROCESSING",
      PROCESSING: o.type === "PICKUP" ? "READY_FOR_PICKUP" : "READY_FOR_DELIVERY",
      READY_FOR_PICKUP: "DELIVERED",
      READY_FOR_DELIVERY: "DELIVERED",
    } as Partial<Record<OS, OS>>
  )[o.status] ?? null;

/* ---------- auth ---------- */
export async function login(email: string, password: string) {
  const res = await request<{ data: { token: string; user: Record<string, unknown> } }>("/auth/login", {
    method: "POST",
    json: { email, password },
  });
  return { token: res.data.token, user: mapUser(res.data.user) };
}

export async function register(i: { name: string; email: string; phone?: string; password: string }) {
  const res = await request<{ data: { user: Record<string, unknown>; verificationRequired?: boolean; resendAfterSeconds?: number } }>("/auth/register", {
    method: "POST",
    json: { name: i.name, email: i.email, phone: i.phone || undefined, password: i.password },
  });
  // No token at sign-up: the account must be verified first.
  return { user: mapUser(res.data.user), resendAfterSeconds: res.data.resendAfterSeconds };
}

export async function verifyEmail(i: { email: string; otp: string }) {
  const res = await request<{ data: { token: string; user: Record<string, unknown> } }>("/auth/verify-email", {
    method: "POST",
    json: { email: i.email, otp: i.otp },
  });
  return { token: res.data.token, user: mapUser(res.data.user) };
}

export async function resendVerification(email: string) {
  const res = await request<{ data: { message: string; resendAfterSeconds?: number } }>("/auth/resend-verification", {
    method: "POST",
    json: { email },
  });
  return res.data;
}

export async function forgotPassword(email: string) {
  const res = await request<{ data: { message: string; resendAfterSeconds?: number } }>("/auth/forgot-password", {
    method: "POST",
    json: { email },
  });
  return res.data;
}

export async function resetPassword(i: { email: string; otp: string; password: string }) {
  const res = await request<{ data: { message: string } }>("/auth/reset-password", {
    method: "POST",
    json: { email: i.email, otp: i.otp, password: i.password },
  });
  return res.data;
}

export async function updateProfile(i: { name: string; phone?: string }) {
  const res = await request<{ data: Record<string, unknown> }>("/users/me", {
    method: "PATCH",
    json: { name: i.name, phone: i.phone },
  });
  return mapUser(res.data);
}

/* ---------- addresses ---------- */
export async function listAddresses(): Promise<Address[]> {
  const res = await request<{ data: Record<string, unknown>[] }>("/addresses");
  return (res.data ?? []).map(mapAddress);
}

export async function saveAddress(i: AddressInput) {
  const body: Record<string, unknown> = {
    label: i.label || "Home",
    phone: (i.phone || "").trim(),
    houseNo: (i.houseNo || "").trim(),
    line1: (i.line || "").trim(),
    line2: (i.line2 || i.county || "").trim(),
    landmark: (i.landmark || "").trim(),
    city: (i.city || "").trim(),
    postcode: (i.postcode || "").trim(),
    isDefault: Boolean(i.isDefault),
  };
  if (i.id) {
    const res = await request<{ data: Record<string, unknown> }>(`/addresses/${i.id}`, {
      method: "PATCH",
      json: body,
    });
    return mapAddress(res.data);
  }
  const res = await request<{ data: Record<string, unknown> }>("/addresses", {
    method: "POST",
    json: body,
  });
  return mapAddress(res.data);
}

export async function setDefaultAddress(id: string) {
  await request(`/addresses/${id}/default`, { method: "PATCH" });
}

export async function deleteAddress(id: string) {
  await request(`/addresses/${id}`, { method: "DELETE" });
}

/** Admin: list addresses belonging to a customer */
export async function listCustomerAddresses(customerId: string): Promise<Address[]> {
  const res = await request<{ data: Record<string, unknown>[] }>(
    `/admin/customers/${customerId}/addresses`,
  );
  return (res.data ?? []).map(mapAddress);
}

/* ---------- catalog (public) ---------- */
export async function listProducts(p: ProductQuery = {}): Promise<Paged<ProductView>> {
  const qs = new URLSearchParams();
  if (p.q) qs.set("search", p.q);
  if (p.categoryId) qs.set("categoryId", p.categoryId);
  if (p.min != null) qs.set("minPrice", String(p.min / 100));
  if (p.max != null) qs.set("maxPrice", String(p.max / 100));
  if (p.inStock) qs.set("inStock", "true");
  if (p.sort) qs.set("sort", p.sort);
  if (p.page) qs.set("page", String(p.page));
  if (p.pageSize) qs.set("limit", String(p.pageSize));
  const q = qs.toString();
  const res = await request<{ data: Record<string, unknown>[]; meta?: Record<string, unknown> }>(
    `/products${q ? `?${q}` : ""}`,
  );
  return mapPaged(res, mapProductView);
}

export async function getProduct(id: string): Promise<ProductView> {
  const res = await request<{ data: Record<string, unknown> }>(`/products/${id}`);
  return mapProductView(res.data);
}

export async function listCategories(all = false): Promise<CategoryRow[]> {
  const path = all ? "/admin/categories" : "/categories";
  const res = await request<{ data: Record<string, unknown>[] }>(path);
  return (res.data ?? []).map(mapCategory);
}

/* ---------- admin catalog ---------- */
export async function saveCategory(i: { id?: string; name: string; parentId: string | null; active: boolean }): Promise<{ id: string }> {
  const body: Record<string, unknown> = { name: i.name, parentId: i.parentId, isActive: i.active };
  if (i.id) {
    await request(`/admin/categories/${i.id}`, { method: "PATCH", json: body });
    return { id: i.id };
  }
  const res = await request<{ data: { id: string } }>("/admin/categories", { method: "POST", json: body });
  return { id: res.data.id };
}

export async function deleteCategory(id: string) {
  await request(`/admin/categories/${id}`, { method: "DELETE" });
}

export async function adminListProducts(p: { q?: string; categoryId?: string; page?: number } = {}) {
  const qs = new URLSearchParams();
  if (p.q) qs.set("search", p.q);
  if (p.categoryId) qs.set("categoryId", p.categoryId);
  if (p.page) qs.set("page", String(p.page));
  const q = qs.toString();
  const res = await request<{ data: Record<string, unknown>[]; meta?: Record<string, unknown> }>(
    `/admin/products${q ? `?${q}` : ""}`,
  );
  return mapPaged(res, mapProductView);
}

export async function saveProduct(i: ProductInput): Promise<{ id: string }> {
  const body: Record<string, unknown> = {
    name: i.name,
    categoryId: i.categoryId,
    price: i.price / 100, // pence → pounds for backend
    unit: i.unit,
    minimumOrderQuantity: i.minQty,
    maximumOrderQuantity: i.maxQty,
    isActive: i.active,
    description: i.description,
  };
  if (i.id) {
    await request(`/admin/products/${i.id}`, { method: "PATCH", json: body });
    return { id: i.id };
  }
  const res = await request<{ data: Record<string, unknown> }>("/admin/products", { method: "POST", json: body });
  return { id: String(res.data?.id ?? res.data?._id ?? "") };
}

/** Upload product image (multipart). Returns relative path e.g. /uploads/xxx.jpg */
export async function uploadProductImage(file: File): Promise<string> {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000/v1";
  const token = (await import("@/stores/auth-store")).useAuthStore.getState().token;
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`${base}/admin/uploads/product-image`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  const body = await res.json().catch(() => null);
  if (res.status === 401) {
    (await import("@/stores/auth-store")).useAuthStore.getState().logout();
  }
  if (!res.ok) {
    const { ApiError } = await import("@/lib/api-error");
    throw new ApiError(res.status, body?.message ?? res.statusText);
  }
  const url = body?.data?.url as string | undefined;
  if (!url) throw new Error("Upload succeeded but no URL returned");
  return url;
}

/** Shared multipart POST to /admin/uploads/product-image. Returns the image URL. */
async function postImageForm(form: FormData): Promise<string> {
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000/v1";
  const token = (await import("@/stores/auth-store")).useAuthStore.getState().token;
  const res = await fetch(`${base}/admin/uploads/product-image`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  const body = await res.json().catch(() => null);
  if (res.status === 401) {
    (await import("@/stores/auth-store")).useAuthStore.getState().logout();
  }
  if (!res.ok) {
    const { ApiError } = await import("@/lib/api-error");
    throw new ApiError(res.status, body?.message ?? res.statusText);
  }
  const url = body?.data?.url as string | undefined;
  if (!url) throw new Error("Upload succeeded but no URL returned");
  return url;
}

/**
 * Upload (or replace) a category image. Sends multipart { image, categoryId }.
 * The backend links the image to the category and removes the previous one.
 */
export async function uploadCategoryImage(categoryId: string, file: File): Promise<string> {
  const form = new FormData();
  form.append("image", file);
  form.append("categoryId", categoryId);
  return postImageForm(form);
}

/**
 * Add ONE image to a product. Sends multipart { image, productId }.
 * Call it once per file to add several images (a product can have up to 8).
 */
export async function uploadProductImageFor(productId: string, file: File): Promise<string> {
  const form = new FormData();
  form.append("image", file);
  form.append("productId", productId);
  return postImageForm(form);
}

/** Delete one image (ImageKit file + Image document). */
export async function deleteImage(imageId: string) {
  await request(`/admin/uploads/image/${imageId}`, { method: "DELETE" });
}

export async function setProductActive(id: string, active: boolean) {
  await request(`/admin/products/${id}`, { method: "PATCH", json: { isActive: active } });
}

export async function deleteProduct(id: string) {
  // Backend uses soft-deactivate; map hard delete intent to inactive
  await request(`/admin/products/${id}`, { method: "PATCH", json: { isActive: false } });
}

export async function listInventory(p: { page?: number; limit?: number } = {}): Promise<Paged<InventoryRow>> {
  const qs = new URLSearchParams();
  if (p.page) qs.set("page", String(p.page));
  if (p.limit) qs.set("limit", String(p.limit));
  const q = qs.toString();
  const res = await request<{ data: Record<string, unknown>[]; meta?: Record<string, unknown> }>(
    `/admin/inventory${q ? `?${q}` : ""}`,
  );
  return mapPaged(res, mapInventoryRow);
}

/** Every product (all pages) - used by the "Adjust stock" product dropdown. */
export async function listAllInventory(): Promise<InventoryRow[]> {
  const all: InventoryRow[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const r = await listInventory({ page });
    all.push(...r.data);
    totalPages = r.meta.totalPages;
    page += 1;
  } while (page <= totalPages && page <= 50);
  return all;
}

export async function listLedger(p: { page?: number; limit?: number } = {}): Promise<Paged<InventoryTx>> {
  const page = p.page ?? 1;
  const limit = p.limit ?? 10;
  type Env = { data?: unknown; meta?: Record<string, unknown> };
  // accepts both { data: [...], meta } and { data: { data: [...], meta } }
  const unwrap = (res: Env): { list: Record<string, unknown>[]; meta?: Record<string, unknown> } => {
    if (Array.isArray(res.data)) return { list: res.data as Record<string, unknown>[], meta: res.meta };
    const inner = (res.data ?? {}) as { data?: unknown; meta?: Record<string, unknown> };
    return { list: Array.isArray(inner.data) ? (inner.data as Record<string, unknown>[]) : [], meta: inner.meta ?? res.meta };
  };
  try {
    const first = unwrap(await request<Env>(`/admin/inventory/transactions?page=${page}&limit=${limit}`));
    // Backend sent paging info -> use it as is (same as products)
    if (first.meta && (first.meta.total !== undefined || first.meta.pages !== undefined || first.meta.totalPages !== undefined)) {
      return mapPaged({ data: first.list, meta: { ...first.meta, limit: first.meta.limit ?? limit } }, mapInventoryTx);
    }
    // No paging info from backend -> load all rows once and page them here
    const all = unwrap(await request<Env>(`/admin/inventory/transactions?limit=1000`)).list.map(mapInventoryTx);
    const totalPages = Math.max(1, Math.ceil(all.length / limit));
    const cur = Math.min(page, totalPages);
    return { data: all.slice((cur - 1) * limit, cur * limit), meta: { page: cur, pageSize: limit, total: all.length, totalPages } };
  } catch (e) {
    console.error("[ledger] /admin/inventory/transactions failed:", e); // open browser Console to see why
    return { data: [], meta: { page: 1, pageSize: limit, total: 0, totalPages: 1 } };
  }
}

export async function adjustStock(i: {
  productId: string;
  qty: number;
  reason: string;
  note?: string;
}) {
  await request("/admin/inventory/adjustments", {
    method: "POST",
    json: {
      productId: i.productId,
      quantity: i.qty,
      type: i.reason,          // backend expects "type"
      reason: i.note || i.reason,
      note: i.note,
    },
  });
}

/* ---------- cart ---------- */
export async function getCart(): Promise<CartLine[]> {
  const res = await request<{ data: { items?: Record<string, unknown>[] } | Record<string, unknown>[] }>("/cart");
  const items = Array.isArray(res.data) ? res.data : (res.data?.items ?? []);
  return items.map(mapCartLine);
}

export async function addToCart(productId: string, by = 1) {
  await request("/cart/items", {
    method: "POST",
    json: { productId, quantity: by },
  });
}

export async function setCartQty(productId: string, qty: number) {
  // Resolve cart item document id from live cart payload
  const res = await request<{ data: { items?: Record<string, unknown>[] } | Record<string, unknown>[] }>("/cart");
  const items = Array.isArray(res.data) ? res.data : (res.data?.items ?? []);
  const raw = items.find((it) => {
    const pid = String((it as { productId?: string }).productId ?? (it as { product?: { id?: string } }).product?.id ?? "");
    return pid === productId;
  }) as Record<string, unknown> | undefined;

  if (!raw) {
    if (qty > 0) await addToCart(productId, qty);
    return;
  }
  const itemId = String(raw.id ?? raw._id ?? productId);
  if (qty <= 0) {
    await request(`/cart/items/${itemId}`, { method: "DELETE" });
    return;
  }
  await request(`/cart/items/${itemId}`, {
    method: "PATCH",
    json: { quantity: qty },
  });
}

export async function clearCart() {
  await request("/cart", { method: "DELETE" });
}

/* ---------- orders (customer) ---------- */
export async function createOrder(i: OrderInput): Promise<Order> {
  const body: Record<string, unknown> = {
    deliveryType: i.type,
    scheduledAt: i.scheduledAt,
  };
  if (i.type === "DELIVERY") {
    if (i.addressId) body.addressId = i.addressId;
    else if (i.address) {
      body.address = {
        line1: i.address.line,
        line2: i.address.line2 || i.address.county || "",
        city: i.address.city,
        postcode: i.address.postcode,
        phone: i.address.phone || "",
        houseNo: i.address.houseNo || "",
        landmark: i.address.landmark || "",
      };
    }
  }
  const res = await request<{ data: Record<string, unknown> }>("/orders", {
    method: "POST",
    json: body,
  });
  return mapOrder(res.data);
}

export async function listMyOrders(p: { group?: OrderGroup; page?: number } = {}): Promise<Paged<Order>> {
  const qs = new URLSearchParams();
  if (p.page) qs.set("page", String(p.page));
  if (p.group && p.group !== "all") {
    const statusMap: Record<string, string> = {
      active: "PENDING,CONFIRMED,PROCESSING,READY_FOR_PICKUP,READY_FOR_DELIVERY,REFUND_PENDING",
      delivered: "DELIVERED",
      cancelled: "CANCELLED",
    };
    if (statusMap[p.group]) qs.set("status", statusMap[p.group]);
  }
  const q = qs.toString();
  const res = await request<{ data: Record<string, unknown>[]; meta?: Record<string, unknown> }>(
    `/orders/me${q ? `?${q}` : ""}`,
  );
  return mapPaged(res, mapOrder);
}

export async function getMyOrder(orderId: string): Promise<Order> {
  const res = await request<{ data: Record<string, unknown> }>(`/orders/me/${orderId}`);
  return mapOrder(res.data);
}

export async function cancelMyOrder(id: string, body: { reason: string; note?: string }) {
  const res = await request<{ data: Record<string, unknown>; message?: string }>(`/orders/me/${id}/cancel`, {
    method: "PATCH",
    json: { reason: body.note ? `${body.reason}: ${body.note}` : body.reason },
  });
  return mapOrder(res.data ?? {});
}

/** Initiate payment — returns payment object (gatewayRef / clientSecret). */
export async function initiatePayment(orderId: string) {
  const init = await request<{
    data: {
      id?: string;
      _id?: string;
      gatewayRef?: string;
      clientSecret?: string;
      gateway?: string;
      approveUrl?: string | null;
      amount?: string;
      currency?: string;
    };
  }>("/payments/initiate", {
    method: "POST",
    json: { orderId },
  });
  return init.data;
}

/** Mock-complete (only works when backend PAYMENT_GATEWAY=mock). */
export async function mockCompletePayment(paymentId: string, orderId?: string): Promise<Order> {
  const res = await request<{ data: { order?: Record<string, unknown> } }>(
    `/payments/${paymentId}/mock-complete`,
    { method: "POST", json: {} },
  );
  const order = res.data?.order;
  if (order) return mapOrder(order);
  if (orderId) return getMyOrder(orderId);
  throw new Error("Payment completed but order not returned");
}

/** Card path: initiate + mock-complete. */
export async function payOrder(id: string, _card: string): Promise<Order> {
  const init = await initiatePayment(id);
  const paymentId = init.id ?? init._id;
  if (!paymentId) throw new Error("Payment initiation failed");
  await request(`/payments/${paymentId}/mock-complete`, { method: "POST", json: {} });
  return getMyOrder(id);
}

/* ---------- admin orders / customers ---------- */
export async function adminListOrders(p: {
  status?: OrderStatus | "ALL";
  q?: string;
  page?: number;
} = {}): Promise<Paged<Order>> {
  const qs = new URLSearchParams();
  if (p.status && p.status !== "ALL") qs.set("status", p.status);
  if (p.q) qs.set("search", p.q);
  if (p.page) qs.set("page", String(p.page));
  const q = qs.toString();
  const res = await request<{ data: Record<string, unknown>[]; meta?: Record<string, unknown> }>(
    `/admin/orders${q ? `?${q}` : ""}`,
  );
  return mapPaged(res, mapOrder);
}

/** Number of orders per status, straight from the database (dashboard pipeline). */
export async function adminOrderStatusCounts(): Promise<Record<OrderStatus, number>> {
  const res = await request<{ data: Record<string, number> }>("/admin/orders/status-counts");
  const raw = res.data ?? {};
  const keys: OrderStatus[] = [
    "PENDING",
    "CONFIRMED",
    "PROCESSING",
    "READY_FOR_PICKUP",
    "READY_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
    "REFUND_PENDING",
  ];
  return Object.fromEntries(keys.map((k) => [k, Number(raw[k] ?? 0)])) as Record<OrderStatus, number>;
}

export async function adminGetOrder(id: string): Promise<Order> {
  const res = await request<{ data: Record<string, unknown> }>(`/admin/orders/${id}`);
  return mapOrder(res.data);
}

export async function adminAdvance(id: string): Promise<Order> {
  const current = await adminGetOrder(id);
  const n = nextStatus(current);
  if (!n) throw new Error(`Order in status ${current.status} cannot move forward`);
  const res = await request<{ data: Record<string, unknown> }>(`/admin/orders/${id}/status`, {
    method: "PATCH",
    json: { status: n },
  });
  return mapOrder(res.data);
}

export async function adminCancelOrder(id: string, reason: string): Promise<Order> {
  const res = await request<{ data: Record<string, unknown> }>(`/admin/orders/${id}/cancel`, {
    method: "PATCH",
    json: { reason },
  });
  return mapOrder(res.data);
}

export async function listCustomers(p: { q?: string; page?: number } = {}): Promise<Paged<User>> {
  const qs = new URLSearchParams();
  if (p.q) qs.set("search", p.q);
  if (p.page) qs.set("page", String(p.page));
  const q = qs.toString();
  const res = await request<{ data: Record<string, unknown>[]; meta?: Record<string, unknown> }>(
    `/admin/customers${q ? `?${q}` : ""}`,
  );
  return mapPaged(res, mapUser);
}

export async function setCustomerActive(id: string, active: boolean) {
  await request(`/admin/customers/${id}/status`, {
    method: "PATCH",
    json: { isActive: active },
  });
}

// silence unused if tree-shaken
void toPence;
void mapProduct;
/* ---------- wishlist ---------- */
export async function getWishlist() {
  const res = await request<{ data: { items?: Record<string, unknown>[] } | Record<string, unknown>[] }>("/wishlist");
  const items = Array.isArray(res.data) ? res.data : (res.data?.items ?? []);
  return { items };
}

export async function addToWishlist(productId: string) {
  await request("/wishlist/items", {
    method: "POST",
    json: { productId },
  });
}

export async function removeFromWishlist(itemId: string) {
  await request(`/wishlist/items/${itemId}`, { method: "DELETE" });
}

export async function removeWishlistByProduct(productId: string) {
  await request(`/wishlist/product/${productId}`, { method: "DELETE" });
}

export async function clearWishlist() {
  await request("/wishlist", { method: "DELETE" });
}

/* ---------- contact / faq / track / returns ---------- */
export async function submitContact(body: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}) {
  return request<{ data: { id: string; status: string } }>("/contact", {
    method: "POST",
    json: body,
  });
}

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
};

export async function listFaqs(params?: { category?: string; q?: string }) {
  const sp = new URLSearchParams();
  if (params?.category) sp.set("category", params.category);
  if (params?.q) sp.set("q", params.q);
  const q = sp.toString();
  const res = await request<{ data: FaqItem[] }>(`/faqs${q ? `?${q}` : ""}`);
  return res.data ?? [];
}

export type TrackedOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  deliveryType: "DELIVERY" | "PICKUP";
  items: { name: string; quantity: number; imageUrl?: string }[];
  total: string;
  scheduledAt?: string | null;
  estimatedDelivery?: string | null;
  events: { at: string | null; text: string }[];
  createdAt: string;
  updatedAt: string;
};

export async function trackOrder(orderId: string, email: string) {
  const sp = new URLSearchParams({ orderId, email });
  const res = await request<{ data: TrackedOrder }>(`/orders/track?${sp}`);
  return res.data;
}

export type ReturnReason =
  | "DAMAGED"
  | "WRONG_ITEM"
  | "NOT_AS_DESCRIBED"
  | "QUALITY_ISSUE"
  | "CHANGED_MIND"
  | "OTHER";

export type EligibleOrder = {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
  deliveredAt: string;
  items: {
    productId: string;
    name: string;
    sku: string;
    quantity: number;
    unitPrice: string;
    imageUrl: string;
  }[];
};

export type ReturnRequestRow = {
  id: string;
  orderId: string;
  orderNumber: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
    unitPrice: string;
    imageUrl: string;
  }[];
  reason: ReturnReason;
  reasonLabel: string;
  comments: string;
  images: string[];
  status: "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED";
  adminNotes: string;
  refundAmount?: string | null;
  refundedAt?: string | null;
  restocked?: boolean;
  createdAt: string;
  updatedAt: string;
};

export async function listEligibleReturnOrders() {
  const res = await request<{ data: EligibleOrder[] }>("/returns/eligible");
  return res.data ?? [];
}

export async function listMyReturns() {
  const res = await request<{ data: ReturnRequestRow[] }>("/returns/my");
  return res.data ?? [];
}

export async function getMyReturn(id: string) {
  const res = await request<{ data: ReturnRequestRow }>(`/returns/${id}`);
  return res.data;
}

export async function createReturnRequest(body: {
  orderId: string;
  reason: ReturnReason;
  comments?: string;
  itemProductIds: string[];
  images?: string[];
}) {
  const res = await request<{ data: ReturnRequestRow }>("/returns", {
    method: "POST",
    json: body,
  });
  return res.data;
}

/* ---------- Admin: Returns ---------- */
export type AdminReturnRow = ReturnRequestRow & {
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
};

export type ReturnStatusCounts = { PENDING: number; APPROVED: number; REJECTED: number; COMPLETED: number };

/** Number of return requests per status (dashboard pipeline). */
export async function adminReturnStatusCounts(): Promise<ReturnStatusCounts> {
  const res = await request<{ data: Partial<ReturnStatusCounts> }>("/admin/returns/status-counts");
  const d = res.data ?? {};
  return {
    PENDING: Number(d.PENDING ?? 0),
    APPROVED: Number(d.APPROVED ?? 0),
    REJECTED: Number(d.REJECTED ?? 0),
    COMPLETED: Number(d.COMPLETED ?? 0),
  };
}

export async function adminListReturns(p: {
  status?: string;
  q?: string;
  page?: number;
  limit?: number;
} = {}) {
  const sp = new URLSearchParams();
  if (p.status && p.status !== "ALL") sp.set("status", p.status);
  if (p.q) sp.set("q", p.q);
  if (p.page) sp.set("page", String(p.page));
  if (p.limit) sp.set("limit", String(p.limit));
  const qs = sp.toString();
  const res = await request<{ data: { data: AdminReturnRow[]; meta: { page: number; limit: number; total: number; totalPages: number } } }>(
    `/admin/returns${qs ? `?${qs}` : ""}`
  );
  return res.data;
}

export async function adminGetReturn(id: string) {
  const res = await request<{ data: AdminReturnRow }>(`/admin/returns/${id}`);
  return res.data;
}

export async function adminUpdateReturnStatus(
  id: string,
  body: { status: "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED"; adminNotes?: string }
) {
  const res = await request<{ data: AdminReturnRow }>(`/admin/returns/${id}/status`, {
    method: "PATCH",
    json: body,
  });
  return res.data;
}

/* ---------- Admin: Contact Messages ---------- */
export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: "NEW" | "READ" | "REPLIED" | "ARCHIVED";
  adminReply?: string;
  repliedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export async function adminListContacts(p: {
  status?: string;
  q?: string;
  page?: number;
  limit?: number;
} = {}) {
  const sp = new URLSearchParams();
  if (p.status && p.status !== "ALL") sp.set("status", p.status);
  if (p.q) sp.set("q", p.q);
  if (p.page) sp.set("page", String(p.page));
  if (p.limit) sp.set("limit", String(p.limit));
  const qs = sp.toString();
  const res = await request<{ data: { data: ContactMessage[]; meta: { page: number; limit: number; total: number; totalPages: number } } }>(
    `/admin/contact-messages${qs ? `?${qs}` : ""}`
  );
  return res.data;
}

export async function adminGetContact(id: string) {
  const res = await request<{ data: ContactMessage }>(`/admin/contact-messages/${id}`);
  return res.data;
}

export async function adminUpdateContactStatus(
  id: string,
  body: { status: "NEW" | "READ" | "REPLIED" | "ARCHIVED" }
) {
  const res = await request<{ data: ContactMessage }>(`/admin/contact-messages/${id}/status`, {
    method: "PATCH",
    json: body,
  });
  return res.data;
}

export async function adminSendContactReply(id: string, message: string) {
  const res = await request<{ data: ContactMessage & { emailStatus?: string } }>(
    `/admin/contact-messages/${id}/reply`,
    {
      method: "POST",
      json: { message },
    }
  );
  return res.data;
}

/* ---------- Admin: FAQs ---------- */
export type AdminFaq = {
  id: string;
  question: string;
  answer: string;
  category: "Orders" | "Shipping" | "Payments" | "Returns" | "Account";
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export async function adminListFaqs(p: {
  category?: string;
  q?: string;
  page?: number;
  limit?: number;
} = {}) {
  const sp = new URLSearchParams();
  if (p.category && p.category !== "ALL") sp.set("category", p.category);
  if (p.q) sp.set("q", p.q);
  if (p.page) sp.set("page", String(p.page));
  if (p.limit) sp.set("limit", String(p.limit));
  const qs = sp.toString();
  const res = await request<{ data: { data: AdminFaq[]; meta: { page: number; limit: number; total: number; totalPages: number } } }>(
    `/admin/faqs${qs ? `?${qs}` : ""}`
  );
  return res.data;
}

export async function adminGetFaq(id: string) {
  const res = await request<{ data: AdminFaq }>(`/admin/faqs/${id}`);
  return res.data;
}

export async function adminCreateFaq(body: {
  question: string;
  answer: string;
  category: string;
  order?: number;
  isActive?: boolean;
}) {
  const res = await request<{ data: AdminFaq }>("/admin/faqs", { method: "POST", json: body });
  return res.data;
}

export async function adminUpdateFaq(
  id: string,
  body: Partial<{ question: string; answer: string; category: string; order: number; isActive: boolean }>
) {
  const res = await request<{ data: AdminFaq }>(`/admin/faqs/${id}`, { method: "PUT", json: body });
  return res.data;
}

export async function adminDeleteFaq(id: string) {
  const res = await request<{ data: { id: string } }>(`/admin/faqs/${id}`, { method: "DELETE" });
  return res.data;
}

export async function adminToggleFaq(id: string) {
  const res = await request<{ data: AdminFaq }>(`/admin/faqs/${id}/toggle`, { method: "PATCH" });
  return res.data;
}
