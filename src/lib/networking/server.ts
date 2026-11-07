/**
 * Server-only API helpers (no client auth store).
 * Use in generateMetadata, Server Components, Route Handlers.
 */
import { mapProductView } from "@/lib/networking/mappers";
import type { ProductView } from "@/types";

const BASE = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000/v1";

export async function getProductPublic(id: string): Promise<ProductView | null> {
  try {
    const res = await fetch(`${BASE}/products/${id}`, {
      next: { revalidate: 60 },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const body = await res.json().catch(() => null);
    const raw = body?.data ?? body;
    if (!raw || typeof raw !== "object") return null;
    return mapProductView(raw as Record<string, unknown>);
  } catch {
    return null;
  }
}
