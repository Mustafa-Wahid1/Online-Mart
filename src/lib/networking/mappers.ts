import type {
  Address,
  CartLine,
  CategoryRow,
  InventoryRow,
  InventoryTx,
  Order,
  OrderItem,
  Paged,
  Product,
  ProductView,
  StockStatus,
  User,
} from "@/types";

/** Backend stores money in dollars (string or number). UI uses integer cents. */

/** ImageKit CDN URLs, local /uploads, or public /images/... */
export function resolveImageUrl(raw: string | null | undefined): string {
  const v = (raw ?? "").trim();
  if (!v) return "/images/placeholder.svg";
  // Full CDN / absolute URLs (ImageKit after migration)
  if (v.startsWith("http://") || v.startsWith("https://") || v.startsWith("data:") || v.startsWith("//")) {
    return v.startsWith("//") ? `https:${v}` : v;
  }
  if (v.startsWith("/images/")) return v;
  if (v.startsWith("/uploads/")) {
    const base = (process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000/v1").replace(/\/v1\/?$/, "");
    return `${base}${v}`;
  }
  // bare filename from older uploads
  if (!v.startsWith("/")) {
    const base = (process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000/v1").replace(/\/v1\/?$/, "");
    return `${base}/uploads/${v}`;
  }
  return v;
}

export function toPence(v: string | number | null | undefined): number {
  if (v === null || v === undefined || v === "") return 0;
  const n = typeof v === "number" ? v : parseFloat(String(v));
  if (Number.isNaN(n)) return 0;
  return Math.round(n * 100);
}

export function mapUser(raw: Record<string, unknown>): User {
  return {
    id: String(raw.id ?? raw._id),
    name: String(raw.name ?? ""),
    email: String(raw.email ?? ""),
    phone: String(raw.phone ?? ""),
    role: (raw.role as User["role"]) ?? "CUSTOMER",
    active: raw.isActive !== undefined ? Boolean(raw.isActive) : raw.active !== false,
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
    totalOrders: Number(raw.totalOrders ?? 0),
    totalSpent: toPence(raw.totalSpent as string | number),
  };
}

export function mapAddress(raw: Record<string, unknown>): Address {
  return {
    id: String(raw.id ?? raw._id),
    userId: String(raw.userId ?? ""),
    label: raw.label ? String(raw.label) : undefined,
    phone: raw.phone ? String(raw.phone) : undefined,
    houseNo: raw.houseNo ? String(raw.houseNo) : undefined,
    line: String(raw.line1 ?? raw.line ?? ""),
    line2: raw.line2 != null ? String(raw.line2) : undefined,
    landmark: raw.landmark ? String(raw.landmark) : undefined,
    city: String(raw.city ?? ""),
    county: String(raw.county ?? raw.region ?? ""),
    postcode: String(raw.postcode ?? ""),
    country: raw.country ? String(raw.country) : undefined,
    lat: raw.lat != null && raw.lat !== "" ? Number(raw.lat) : null,
    lng: raw.lng != null && raw.lng !== "" ? Number(raw.lng) : null,
    formattedAddress: raw.formattedAddress ? String(raw.formattedAddress) : undefined,
    isDefault: Boolean(raw.isDefault),
  };
}

export function mapCategory(raw: Record<string, unknown>): CategoryRow {
  // Support common API shapes: productCount, productsCount, _count.products, count
  const nestedCount =
    raw._count && typeof raw._count === "object"
      ? Number(
          (raw._count as Record<string, unknown>).products ??
            (raw._count as Record<string, unknown>).product ??
            0,
        )
      : 0;
  const productCount = Number(
    raw.productCount ?? raw.productsCount ?? raw.count ?? nestedCount ?? 0,
  );
  return {
    id: String(raw.id ?? raw._id),
    name: String(raw.name ?? ""),
    parentId: raw.parentId ? String(raw.parentId) : null,
    active: raw.isActive !== undefined ? Boolean(raw.isActive) : Boolean(raw.active ?? true),
    productCount: Number.isFinite(productCount) ? productCount : 0,
    childCount: Number(raw.childCount ?? 0),
    depth: (Number(raw.depth ?? 0) === 1 ? 1 : 0) as 0 | 1,
    image: resolveImageUrl(String(raw.imageUrl ?? raw.image ?? "")),
  };
}

export function mapProduct(raw: Record<string, unknown>): Product {
  return {
    id: String(raw.id ?? raw._id),
    name: String(raw.name ?? ""),
    sku: String(raw.sku ?? ""),
    categoryId: String(raw.categoryId ?? ""),
    price: toPence(raw.price as string | number),
    unit: String(raw.unit ?? "each"),
    minQty: Number(raw.minimumOrderQuantity ?? raw.minQty ?? 1),
    maxQty: Number(raw.maximumOrderQuantity ?? raw.maxQty ?? 99),
    active: raw.isActive !== undefined ? Boolean(raw.isActive) : Boolean(raw.active ?? true),
    image: resolveImageUrl(String(raw.imageUrl ?? raw.image ?? "")),
    imageUrls: Array.isArray(raw.imageUrls)
      ? (raw.imageUrls as string[]).map((u) => resolveImageUrl(String(u)))
      : raw.imageUrl
        ? [resolveImageUrl(String(raw.imageUrl))]
        : [],
    images: Array.isArray(raw.images)
      ? (raw.images as Array<{ id?: unknown; url?: unknown }>)
          .filter((i) => i && i.url)
          .map((i) => ({ id: String(i.id ?? ""), url: resolveImageUrl(String(i.url)) }))
      : [],
    description: String(raw.description ?? ""),
  };
}

export function mapProductView(raw: Record<string, unknown>): ProductView {
  const p = mapProduct(raw);
  const inv = (raw.inventory as Record<string, unknown> | undefined) ?? raw;
  const qty = Number(inv.qtyOnHand ?? raw.qtyOnHand ?? 0);
  const status = String(inv.status ?? raw.stockStatus ?? (qty <= 0 ? "OUT_OF_STOCK" : "IN_STOCK")) as StockStatus;
  return {
    ...p,
    qtyOnHand: qty,
    stockStatus: status,
    categoryName: String(raw.categoryName ?? (raw.category as { name?: string } | undefined)?.name ?? ""),
  };
}

export function mapCartLine(raw: Record<string, unknown>): CartLine {
  const productRaw = (raw.product as Record<string, unknown>) ?? raw;
  const product = mapProductView({
    ...productRaw,
    inventory: raw.inventory ?? productRaw.inventory,
    qtyOnHand: (raw.inventory as { qtyOnHand?: number } | undefined)?.qtyOnHand ?? productRaw.qtyOnHand,
    stockStatus: (raw.inventory as { status?: string } | undefined)?.status ?? productRaw.stockStatus,
  });
  const qty = Number(raw.quantity ?? raw.qty ?? 0);
  return {
    product,
    qty,
    lineTotal: toPence(raw.lineTotal as string | number) || product.price * qty,
  };
}

function mapOrderItem(raw: Record<string, unknown>): OrderItem {
  return {
    productId: String(raw.productId ?? ""),
    name: String(raw.name ?? ""),
    image: resolveImageUrl(String(raw.image ?? raw.imageUrl ?? "")),
    qty: Number(raw.quantity ?? raw.qty ?? 0),
    price: toPence((raw.unitPrice ?? raw.price) as string | number | null | undefined),
  };
}

export function mapOrder(raw: Record<string, unknown>): Order {
  // Backend may send the delivery address under different keys, or only flat fields.
  // Ignore bare ids (ObjectId / uuid strings) - they are not displayable.
  const looksLikeId = (v: unknown) =>
    typeof v === "string" && /^([0-9a-f]{24}|[0-9a-f]{8}-[0-9a-f-]{27})$/i.test(v.trim());
  const candidates = [
    raw.address,
    raw.deliveryAddress,
    raw.shippingAddress,
    raw.addressSnapshot,
    raw.addressId,
  ];
  let addressObj = candidates.find(
    (c) => c != null && c !== "" && !looksLikeId(c),
  ) as Record<string, unknown> | string | null | undefined;
  if (!addressObj && (raw.line1 || raw.city || raw.houseNo)) {
    addressObj = raw; // flat fields on the order itself
  }
  let addressStr: string | null = null;
  let delivery: Order["delivery"] = null;
  if (typeof addressObj === "string") addressStr = addressObj;
  else if (addressObj && typeof addressObj === "object") {
    const a = addressObj as Record<string, unknown>;
    const head = [a.houseNo ? `House ${a.houseNo}` : null, a.line1, a.line2, a.landmark ? `Near ${a.landmark}` : null, a.city, a.postcode, a.country]
      .filter(Boolean)
      .map(String);
    const phoneBit = a.phone ? `Phone: ${a.phone}` : null;
    const bits = [...head, phoneBit].filter(Boolean);
    addressStr = bits.length ? bits.join(", ") : null;
    const lat = a.lat != null && a.lat !== "" ? Number(a.lat) : null;
    const lng = a.lng != null && a.lng !== "" ? Number(a.lng) : null;
    delivery = {
      phone: a.phone ? String(a.phone) : undefined,
      houseNo: a.houseNo ? String(a.houseNo) : undefined,
      line: a.line1 ? String(a.line1) : a.line ? String(a.line) : undefined,
      line2: a.line2 ? String(a.line2) : undefined,
      landmark: a.landmark ? String(a.landmark) : undefined,
      city: a.city ? String(a.city) : undefined,
      postcode: a.postcode ? String(a.postcode) : undefined,
      country: a.country ? String(a.country) : undefined,
      lat: Number.isFinite(lat as number) ? lat : null,
      lng: Number.isFinite(lng as number) ? lng : null,
      formattedAddress: a.formattedAddress ? String(a.formattedAddress) : undefined,
    };
  }

  return {
    id: String(raw.id ?? raw._id),
    number: String(raw.orderNumber ?? raw.number ?? ""),
    userId: String(raw.userId ?? ""),
    customerName: String(raw.customerName ?? raw.userName ?? ""),
    type: (raw.deliveryType ?? raw.type ?? "DELIVERY") as Order["type"],
    address: addressStr,
    scheduledAt: raw.scheduledAt
      ? String(raw.scheduledAt)
      : raw.pickupScheduledAt
        ? String(raw.pickupScheduledAt)
        : null,
    items: Array.isArray(raw.items) ? (raw.items as Record<string, unknown>[]).map(mapOrderItem) : [],
    total: toPence(raw.total as string | number),
    status: raw.status as Order["status"],
    paymentStatus: (raw.paymentStatus as Order["paymentStatus"]) ?? "UNPAID",
    paymentId: raw.paymentId ? String(raw.paymentId) : null,
    cancelReason: raw.cancelReason ? String(raw.cancelReason) : null,
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
    payDeadline: String(raw.paymentExpiresAt ?? raw.payDeadline ?? raw.createdAt ?? new Date().toISOString()),
    refundAt: raw.refundAt ? String(raw.refundAt) : null,
    events: Array.isArray(raw.events)
      ? (raw.events as { at?: string; text?: string }[]).map((e) => ({
          at: String(e.at ?? ""),
          text: String(e.text ?? ""),
        }))
      : [],
    delivery,
  };
}

export function mapInventoryRow(raw: Record<string, unknown>): InventoryRow {
  const product = (raw.product as Record<string, unknown> | undefined) ?? {};
  return {
    productId: String(raw.productId ?? raw.id ?? product.id ?? ""),
    name: String(product.name ?? raw.name ?? raw.productName ?? ""),
    sku: String(product.sku ?? raw.sku ?? ""),
    image: resolveImageUrl(String(product.imageUrl ?? raw.imageUrl ?? "")),
    qtyOnHand: Number(raw.qtyOnHand ?? 0),
    lowThreshold: Number(raw.lowStockThreshold ?? raw.lowThreshold ?? 10),
    stockStatus: (raw.status ?? raw.stockStatus ?? "OUT_OF_STOCK") as StockStatus,
  };
}

export function mapInventoryTx(raw: Record<string, unknown>): InventoryTx {
  const typeRaw = String(raw.type ?? raw.reason ?? "ADJUSTMENT");
  let type: InventoryTx["type"] = "ADJUSTMENT";
  if (typeRaw.includes("RECEIVED") || typeRaw === "RESTOCK") type = "RECEIVED";
  else if (typeRaw.includes("CONSUMED")) type = "CONSUMED";
  else if (typeRaw.includes("RELEASED")) type = "RELEASED";
  else type = "ADJUSTMENT";

  return {
    id: String(raw.id ?? raw._id),
    productId: String(raw.productId ?? ""),
    productName: String(raw.productName ?? raw.name ?? ""),
    type,
    qty: Number(raw.quantity ?? raw.qty ?? 0),
    reason: String(raw.reason ?? raw.type ?? ""),
    at: String(raw.createdAt ?? raw.at ?? new Date().toISOString()),
  };
}

export function mapPaged<T, R>(
  envelope: { data?: unknown; meta?: Record<string, unknown> },
  mapItem: (raw: Record<string, unknown>) => R,
): Paged<R> {
  const list = Array.isArray(envelope.data) ? envelope.data : [];
  const meta = envelope.meta ?? {};
  const page = Number(meta.currentPage ?? meta.page ?? 1);
  const pageSize = Number(meta.limit ?? meta.pageSize ?? 8);
  const total = Number(meta.total ?? list.length);
  const totalPages = Number(meta.pages ?? meta.totalPages ?? Math.max(1, Math.ceil(total / pageSize)));
  return {
    data: list.map((item) => mapItem(item as Record<string, unknown>)),
    meta: { page, pageSize, total, totalPages },
  };
}