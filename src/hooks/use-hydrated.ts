"use client";
import { useAuthStore } from "@/stores/auth-store";

/** True once the persisted session has been read from localStorage. */
export const useHydrated = () => useAuthStore((s) => s.hydrated);