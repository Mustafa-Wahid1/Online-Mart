import type { OrderStatus, PaymentStatus, StockStatus } from "@/types";

export const PAYMENT_WINDOW_MS = 5 * 60 * 1000;
export const LOW_STOCK_DEFAULT = 10;
export const PAGE_SIZE = 8;
/** Time slots offered for both delivery and pickup: 5 PM, 6 PM, 7 PM, 8 PM. */
export const SLOT_HOURS = [17, 18, 19, 20] as const;
/** Today's slot is hidden once it is closer than this to "now". */
export const SLOT_LEAD_MS = 30 * 60 * 1000;
export const CANCEL_REASONS = ["Changed my mind", "Ordered by mistake", "Found a better price", "Delivery too slow", "Other"] as const;
export const ADJUST_REASONS = ["RECEIVED", "ADJUSTMENT", "DAMAGE", "RETURN_TO_SUPPLIER"] as const;

type Tone = "success" | "warning" | "info" | "danger";
export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: Tone }> = {
  PENDING: { label: "Pending payment", tone: "warning" },
  CONFIRMED: { label: "Confirmed", tone: "info" },
  PROCESSING: { label: "Processing", tone: "warning" },
  READY_FOR_PICKUP: { label: "Ready for pickup", tone: "success" },
  READY_FOR_DELIVERY: { label: "Ready for delivery", tone: "success" },
  DELIVERED: { label: "Delivered", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
  REFUND_PENDING: { label: "Refund pending", tone: "danger" },
};
export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: Tone }> = {
  UNPAID: { label: "Unpaid", tone: "warning" },
  PAID: { label: "Paid", tone: "success" },
  FAILED: { label: "Payment failed", tone: "danger" },
  REFUNDED: { label: "Refunded", tone: "info" },
};
export const STOCK_STATUS: Record<StockStatus, { label: string; tone: Tone }> = {
  IN_STOCK: { label: "In stock", tone: "success" },
  LOW_STOCK: { label: "Low stock", tone: "warning" },
  OUT_OF_STOCK: { label: "Out of stock", tone: "danger" },
};
