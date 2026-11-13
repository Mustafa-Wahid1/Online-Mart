"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, BellOff, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { useHydrated } from "@/hooks/use-hydrated";
import { routes } from "@/lib/routes";
import { cn, fmtDate } from "@/lib/utils";
import {
  useMarkAllRead,
  useMarkRead,
  useNotifications,
  useUnreadCount,
  type AppNotification,
} from "@/services/notifications";
import { useAuthStore } from "@/stores/auth-store";
import type { Role } from "@/types";

/** Where a notification should take the user when clicked. */
function hrefFor(n: AppNotification, role: Role): string | null {
  const orderId = typeof n.data?.orderId === "string" ? n.data.orderId : undefined;
  const productId = typeof n.data?.productId === "string" ? n.data.productId : undefined;

  const returnId = typeof n.data?.returnId === "string" ? n.data.returnId : undefined;
  const contactId = typeof n.data?.contactId === "string" ? n.data.contactId : undefined;

  if (role === "ADMIN") {
    if (n.type === "ADMIN_RETURN_REQUESTED") return returnId ? routes.admin.return(returnId) : routes.admin.returns;
    if (n.type === "ADMIN_CONTACT_MESSAGE") return contactId ? routes.admin.contactMessage(contactId) : routes.admin.contactMessages;
    if (n.type === "ADMIN_NEW_CUSTOMER") return routes.admin.customers;
    if (n.type === "ADMIN_LOW_STOCK" || n.type === "ADMIN_OUT_OF_STOCK") return routes.admin.inventory;
    if (orderId) return routes.admin.order(orderId);
    if (n.type === "ADMIN_SYSTEM_ERROR") return routes.admin.orders;
    return null;
  }

  switch (n.type) {
    case "PAYMENT_REMINDER":
      return orderId ? routes.payment(orderId) : null;
    case "WISHLIST_BACK_IN_STOCK":
    case "WISHLIST_LOW_STOCK":
    case "CART_LOW_STOCK":
    case "CART_OUT_OF_STOCK":
      return productId ? routes.product(productId) : null;
    case "RETURN_STATUS":
      return routes.returns;
    case "CONTACT_REPLIED":
      return routes.contact;
    case "PROFILE_UPDATED":
      return routes.profile;
    case "ADDRESS_UPDATED":
      return routes.addresses;
    case "WELCOME":
      return routes.shop;
    default:
      return orderId ? routes.order(orderId) : null;
  }
}

function BellInner({ role }: { role: Role }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const list = useNotifications();
  const unread = useUnreadCount();
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();

  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", click);
      document.removeEventListener("keydown", key);
    };
  }, []);

  const count = unread.data ?? 0;
  const items = (list.data?.pages ?? []).flatMap((p) => p.items);

  const openItem = (n: AppNotification) => {
    if (!n.readAt) markRead.mutate(n.id);
    setOpen(false);
    const href = hrefFor(n, role);
    if (href) router.push(href);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Notifications, ${count} unread`}
        className="relative grid size-10 place-items-center rounded-md hover:bg-muted"
      >
        <Bell className="size-5" />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-30 w-[min(22rem,calc(100vw-5rem))] rounded-xl border border-border bg-card text-foreground shadow-lg">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <p className="text-sm font-bold">Notifications</p>
            <button
              type="button"
              onClick={() => markAll.mutate()}
              disabled={count === 0}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-soft disabled:pointer-events-none disabled:opacity-50"
            >
              <CheckCheck className="size-3.5" />
              Mark all as read
            </button>
          </div>

          <div className="max-h-[min(24rem,70vh)] overflow-y-auto p-1.5">
            {list.isPending ? (
              <div className="space-y-2 p-2" aria-busy="true" aria-label="Loading notifications">
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={i} className="space-y-1.5 rounded-md p-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                ))}
              </div>
            ) : list.isError ? (
              <ErrorState error={list.error} onRetry={() => list.refetch()} />
            ) : items.length === 0 ? (
              <EmptyState icon={BellOff} title="No notifications yet" description="Order updates and alerts will show up here." />
            ) : (
              <ul>
                {items.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => openItem(n)}
                      className="flex w-full items-start gap-3 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-soft hover:text-primary"
                    >
                      <span
                        aria-hidden
                        className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.readAt ? "bg-transparent" : "bg-primary")}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="sr-only">{n.readAt ? "Read: " : "Unread: "}</span>
                        <span className={cn("block text-sm", n.readAt ? "font-medium" : "font-bold")}>{n.title}</span>
                        <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">{n.message}</span>
                        <span className="mt-1 block text-[11px] text-muted-foreground">{fmtDate(n.createdAt)}</span>
                      </span>
                    </button>
                  </li>
                ))}
                {list.hasNextPage && (
                  <li className="p-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full hover:bg-soft hover:text-primary"
                      loading={list.isFetchingNextPage}
                      loadingText="Loading…"
                      onClick={() => list.fetchNextPage()}
                    >
                      Load older
                    </Button>
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Notification bell. Renders only for a logged-in user (customer or admin). */
export function NotificationBell() {
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  if (!hydrated || !user) return null;
  return <BellInner role={user.role} />;
}
