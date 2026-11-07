import { useAuthStore } from "@/stores/auth-store";
import { ApiError } from "@/lib/api-error";

const BASE = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000/v1";

type RequestInitJson = RequestInit & { json?: unknown };

/**
 * Typed fetch wrapper for the OnlineMart Express backend.
 * Attaches JWT from the auth store, unwraps envelopes, throws ApiError on non-2xx.
 */
export async function request<T>(path: string, init: RequestInitJson = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers: Record<string, string> = {
    ...(init.json !== undefined || init.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(init.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers,
    body: init.json !== undefined ? JSON.stringify(init.json) : init.body,
  });

  if (res.status === 401) {
    useAuthStore.getState().logout();
  }

  const body = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    const message =
      (body && typeof body === "object" && "message" in body && String((body as { message: unknown }).message)) ||
      res.statusText ||
      "Request failed";
    const code = body && typeof body === "object" && "error" in body ? String((body as { error: unknown }).error) : undefined;
    throw new ApiError(res.status, message, code);
  }

  if (body && typeof body === "object" && "data" in body) {
    return body as T;
  }
  return body as T;
}

export function unwrapData<T>(envelope: { data: T }): T {
  return envelope.data;
}
