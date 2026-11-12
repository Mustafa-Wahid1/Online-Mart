export type Role = "ADMIN" | "CUSTOMER";
export type User = { id: string; name: string; email: string; phone: string; role: Role; active: boolean; createdAt: string; totalOrders: number; totalSpent: number };
export type Address = {
  id: string;
  userId: string;
  label?: string;
  phone?: string;
  houseNo?: string;
  line: string;
  line2?: string;
  landmark?: string;
  city: string;
  county: string;
  postcode: string;
  country?: string;
  lat?: number | null;
  lng?: number | null;
  formattedAddress?: string;
  isDefault: boolean;
};
export type Category = { id: string; name: string; parentId: string | null; active: boolean };
export type CategoryRow = Category & { productCount: number; childCount: number; depth: 0 | 1; image?: string };
/** One image of a product. id is needed to delete it. */
export type ProductImageItem = { id: string; url: string };
export type Product = { id: string; name: string; sku: string; categoryId: string; price: number; unit: string; minQty: number; maxQty: number; active: boolean; image: string; imageUrls?: string[]; images?: ProductImageItem[]; description: string };
export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
export type ProductView = Product & { qtyOnHand: number; stockStatus: StockStatus; categoryName: string };
export type InventoryRow = { productId: string; name: string; sku: string; image: string; qtyOnHand: number; lowThreshold: number; stockStatus: StockStatus };
export type TxType = "RECEIVED" | "ADJUSTMENT" | "CONSUMED" | "RELEASED";
export type InventoryTx = { id: string; productId: string; productName: string; type: TxType; qty: number; reason: string; at: string };
export type OrderStatus = "PENDING" | "CONFIRMED" | "PROCESSING" | "READY_FOR_PICKUP" | "READY_FOR_DELIVERY" | "DELIVERED" | "CANCELLED" | "REFUND_PENDING";
export type PaymentStatus = "UNPAID" | "PAID" | "FAILED" | "REFUNDED";
export type FulfilmentType = "DELIVERY" | "PICKUP";
export type OrderItem = { productId: string; name: string; image: string; qty: number; price: number };
export type OrderEvent = { at: string; text: string };
export type OrderDelivery = {
  phone?: string;
  houseNo?: string;
  line?: string;
  line2?: string;
  landmark?: string;
  city?: string;
  postcode?: string;
  country?: string;
  lat?: number | null;
  lng?: number | null;
  formattedAddress?: string;
};
export type Order = {
  id: string; number: string; userId: string; customerName: string; type: FulfilmentType;
  address: string | null; scheduledAt: string | null; items: OrderItem[]; total: number;
  status: OrderStatus; paymentStatus: PaymentStatus; paymentId: string | null; cancelReason: string | null;
  createdAt: string; payDeadline: string; refundAt: string | null; events: OrderEvent[];
  /** Structured delivery location for admin map / rider */
  delivery?: OrderDelivery | null;
};
export type CartLine = { product: ProductView; qty: number; lineTotal: number };
export type Paged<T> = { data: T[]; meta: { page: number; pageSize: number; total: number; totalPages: number } };
