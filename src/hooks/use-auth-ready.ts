"use client";
import { useAuthStore } from "@/stores/auth-store";

/**
 * True once the saved session has been read AND a token exists.
 * Protected queries wait for this, so a reload never sends a request without
 * a token (which would 401 and log the user out).
 */
export const useAuthReady = () => useAuthStore((s) => s.hydrated && !!s.token);
