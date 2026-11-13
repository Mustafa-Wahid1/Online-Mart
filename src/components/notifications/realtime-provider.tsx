"use client";
import { useEffect } from "react";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { connectSocket, disconnectSocket } from "@/lib/socket";
import { bindNotificationSoundUnlock, playNotificationSound } from "@/lib/notification-sound";
import { addNotificationToCache, type AppNotification } from "@/services/notifications";
import { useAuthStore } from "@/stores/auth-store";

/** Invalidate existing query keys by first key segment; when an id is given, only keys containing it. */
const inv = (qc: QueryClient, name: string, id?: string) =>
  qc.invalidateQueries({
    predicate: (q) => q.queryKey[0] === name && (!id || q.queryKey.includes(id)),
  });

/** Maps a notification to the existing query keys whose data it changes. No page code is touched. */
function syncData(qc: QueryClient, n: AppNotification) {
  const orderId = typeof n.data?.orderId === "string" ? n.data.orderId : undefined;
  const productId = typeof n.data?.productId === "string" ? n.data.productId : undefined;

  switch (n.type) {
    // C1–C5: customer order, payment and refund events
    case "ORDER_STATUS":
    case "PAYMENT_REMINDER":
    case "PAYMENT_EXPIRED":
    case "PAYMENT_RECEIVED":
    case "PAYMENT_FAILED":
    case "REFUND_PENDING":
    case "REFUND_COMPLETED":
      inv(qc, "orders");
      inv(qc, "order", orderId);
      break;

    // A1, A3: admin order events that also move stock
    case "ADMIN_NEW_ORDER":
    case "ADMIN_ORDER_CANCELLED":
      inv(qc, "admin-orders");
      inv(qc, "admin-order", orderId);
      inv(qc, "ledger");
      inv(qc, "inventory");
      break;

    // A2, A6: admin payment and processing events
    case "ADMIN_PAYMENT_RECEIVED":
    case "ADMIN_PAYMENT_FAILED":
    case "ADMIN_SYSTEM_ERROR":
      inv(qc, "admin-orders");
      inv(qc, "admin-order", orderId);
      break;

    // C6: wishlist stock
    case "WISHLIST_BACK_IN_STOCK":
    case "WISHLIST_LOW_STOCK":
      inv(qc, "wishlist");
      inv(qc, "products");
      inv(qc, "product", productId);
      break;

    // C7: cart stock
    case "CART_LOW_STOCK":
    case "CART_OUT_OF_STOCK":
      inv(qc, "cart");
      inv(qc, "products");
      inv(qc, "product", productId);
      break;

    // A4: admin stock alerts
    case "ADMIN_LOW_STOCK":
    case "ADMIN_OUT_OF_STOCK":
      inv(qc, "inventory");
      inv(qc, "ledger");
      inv(qc, "admin-products");
      inv(qc, "products");
      inv(qc, "product", productId);
      break;

    // A5: new customer
    case "ADMIN_NEW_CUSTOMER":
      inv(qc, "customers");
      break;

    // Returns
    case "ADMIN_RETURN_REQUESTED":
      qc.invalidateQueries({ queryKey: ["admin", "returns"] });
      break;
    case "RETURN_STATUS":
      inv(qc, "returns");
      inv(qc, "orders");
      inv(qc, "order", orderId);
      break;

    // Contact messages
    case "ADMIN_CONTACT_MESSAGE":
      qc.invalidateQueries({ queryKey: ["admin", "contacts"] });
      break;

    // C8: address changes
    case "ADDRESS_UPDATED":
      inv(qc, "addresses");
      break;

    default:
      break;
  }
}

function showToast(n: AppNotification) {
  const opts = { description: n.message };
  if (/FAILED|ERROR/.test(n.type)) toast.error(n.title, opts);
  else if (/REMINDER|EXPIRED|LOW_STOCK|OUT_OF_STOCK|REFUND_PENDING|ORDER_CANCELLED/.test(n.type)) toast.warning(n.title, opts);
  else toast(n.title, opts);
}

/**
 * The one place that owns the socket: connects while logged in, adds live notifications to the
 * cache, toasts them, and refetches the existing queries they affect. Renders nothing.
 */
export function RealtimeProvider() {
  const qc = useQueryClient();
  const hydrated = useAuthStore((s) => s.hydrated);
  const token = useAuthStore((s) => s.token);
  const uid = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    if (!hydrated || !token || !uid) return;
    bindNotificationSoundUnlock();
    const socket = connectSocket();
    let connectedBefore = false;

    const onConnect = () => {
      // Catch up on anything missed before / while the socket was down.
      qc.invalidateQueries({ queryKey: ["notifications"] });
      qc.invalidateQueries({ queryKey: ["notifications-unread"] });
      if (connectedBefore) qc.refetchQueries({ type: "active" });
      connectedBefore = true;
    };

    const onNew = (n: AppNotification) => {
      if (!n || !n.id) return;
      if (!addNotificationToCache(qc, uid, n)) return;
      playNotificationSound();
      showToast(n);
      syncData(qc, n);
    };

    socket.on("connect", onConnect);
    socket.on("notification:new", onNew);
    return () => {
      disconnectSocket();
    };
  }, [hydrated, token, uid, qc]);

  return null;
}
