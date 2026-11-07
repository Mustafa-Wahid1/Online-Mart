"use client";
import { useEffect, useState } from "react";
import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider, useTheme } from "@/components/theme-provider";
import { Toaster } from "sonner";
import { toast } from "sonner";
import { errMsg } from "@/lib/api-error";
import { useAuthStore } from "@/stores/auth-store";
import { RealtimeProvider } from "@/components/notifications/realtime-provider";

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return <Toaster position="bottom-center" richColors theme={(resolvedTheme as "light" | "dark" | undefined) ?? "light"} />;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
        // Mutations show an error toast, unless they handle the error inline (meta.silent).
        mutationCache: new MutationCache({
          onError: (e, _v, _c, m) => {
            if (!m?.meta?.silent) toast.error(errMsg(e));
          },
        }),
      }),
  );
  useEffect(() => {
    useAuthStore.persist.rehydrate();
  }, []);
  return (
    <ThemeProvider>
      <QueryClientProvider client={client}>
        {children}
        <RealtimeProvider />
        <ThemedToaster />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
