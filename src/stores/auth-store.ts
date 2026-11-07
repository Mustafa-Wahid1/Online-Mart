import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { User } from "@/types";

type AuthState = {
  token: string | null;
  user: User | null;
  hydrated: boolean;
  login: (token: string, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
};

/** Session lives in zustand and is persisted. skipHydration avoids SSR/client mismatches (see Providers). */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      hydrated: false,
      login: (token, user) => set({ token, user }),
      setUser: (user) => set({ user }),
      logout: () => set({ token: null, user: null }),
    }),
    {
      name: "om:auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ token: s.token, user: s.user }),
      skipHydration: true,
    },
  ),
);

// Guard for environments where persist API may be unavailable during SSR/prerender
if (typeof window !== "undefined" && useAuthStore.persist?.onFinishHydration) {
  useAuthStore.persist.onFinishHydration(() => useAuthStore.setState({ hydrated: true }));
}
