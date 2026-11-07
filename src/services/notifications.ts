"use client";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from "@tanstack/react-query";
import { request } from "@/lib/networking/request";
import { useAuthReady } from "@/hooks/use-auth-ready";
import { useAuthStore } from "@/stores/auth-store";

export type NotificationData = {
  orderId?: string;
  orderNumber?: string;
  productId?: string;
  status?: string;
  [key: string]: unknown;
};

export type AppNotification = {
  id: string;
  type: string;
  title: string;
  message: string;
  data: NotificationData;
  readAt: string | null;
  createdAt: string;
};

export type NotificationPage = { items: AppNotification[]; nextCursor: string | null };
type NotificationCache = InfiniteData<NotificationPage, string | undefined>;

const PAGE_SIZE = 20;

export const notificationsKey = (uid?: string) => ["notifications", uid] as const;
export const unreadKey = (uid?: string) => ["notifications-unread", uid] as const;

const useUid = () => useAuthStore((s) => s.user?.id);

async function fetchPage(cursor?: string): Promise<NotificationPage> {
  const qs = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (cursor) qs.set("cursor", cursor);
  const res = await request<{ data: AppNotification[]; meta?: { nextCursor?: string | null } }>(
    `/notifications?${qs.toString()}`,
  );
  return { items: res.data ?? [], nextCursor: res.meta?.nextCursor ?? null };
}

export function useNotifications() {
  const uid = useUid();
  const ready = useAuthReady();
  return useInfiniteQuery({
    queryKey: notificationsKey(uid),
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled: ready && !!uid,
  });
}

export function useUnreadCount() {
  const uid = useUid();
  const ready = useAuthReady();
  return useQuery({
    queryKey: unreadKey(uid),
    queryFn: async () => {
      const res = await request<{ data: { count: number } }>("/notifications/unread-count");
      return res.data?.count ?? 0;
    },
    enabled: ready && !!uid,
  });
}

/** Adds a live notification to the cached list and unread count. Returns false if already cached. */
export function addNotificationToCache(qc: QueryClient, uid: string, n: AppNotification): boolean {
  const cached = qc.getQueryData<NotificationCache>(notificationsKey(uid));
  if (!cached) {
    qc.invalidateQueries({ queryKey: notificationsKey(uid) });
    qc.invalidateQueries({ queryKey: unreadKey(uid) });
    return true;
  }
  if (cached.pages.some((p) => p.items.some((x) => x.id === n.id))) return false;
  qc.setQueryData<NotificationCache>(notificationsKey(uid), {
    ...cached,
    pages: cached.pages.map((p, i) => (i === 0 ? { ...p, items: [n, ...p.items] } : p)),
  });
  if (qc.getQueryData<number>(unreadKey(uid)) === undefined) {
    qc.invalidateQueries({ queryKey: unreadKey(uid) });
  } else {
    qc.setQueryData<number>(unreadKey(uid), (c) => (c ?? 0) + 1);
  }
  return true;
}

/** Marks cached rows as read; returns how many were unread before. */
function markCachedRead(qc: QueryClient, uid: string | undefined, match: (n: AppNotification) => boolean): number {
  const cached = qc.getQueryData<NotificationCache>(notificationsKey(uid));
  if (!cached) return 0;
  let changed = 0;
  const now = new Date().toISOString();
  qc.setQueryData<NotificationCache>(notificationsKey(uid), {
    ...cached,
    pages: cached.pages.map((p) => ({
      ...p,
      items: p.items.map((n) => {
        if (!n.readAt && match(n)) {
          changed += 1;
          return { ...n, readAt: now };
        }
        return n;
      }),
    })),
  });
  return changed;
}

export function useMarkRead() {
  const qc = useQueryClient();
  const uid = useUid();
  return useMutation({
    mutationFn: (id: string) => request(`/notifications/${id}/read`, { method: "PATCH" }),
    onMutate: (id) => {
      const changed = markCachedRead(qc, uid, (n) => n.id === id);
      if (changed > 0) qc.setQueryData<number>(unreadKey(uid), (c) => Math.max(0, (c ?? 0) - changed));
    },
    onError: () => {
      qc.invalidateQueries({ queryKey: notificationsKey(uid) });
      qc.invalidateQueries({ queryKey: unreadKey(uid) });
    },
    meta: { silent: true },
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  const uid = useUid();
  return useMutation({
    mutationFn: () => request("/notifications/read-all", { method: "PATCH" }),
    onMutate: () => {
      markCachedRead(qc, uid, () => true);
      qc.setQueryData<number>(unreadKey(uid), 0);
    },
    onError: () => {
      qc.invalidateQueries({ queryKey: notificationsKey(uid) });
      qc.invalidateQueries({ queryKey: unreadKey(uid) });
    },
    meta: { silent: true },
  });
}
