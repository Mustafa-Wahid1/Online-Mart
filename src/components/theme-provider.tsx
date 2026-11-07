"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

/**
 * Small light/dark/system theme provider.
 * The no-flash script lives in app/layout.tsx (a server component), so React never renders a <script> on the client.
 */
type Theme = "light" | "dark" | "system";
type Resolved = "light" | "dark";
export const THEME_KEY = "om:theme";

const Ctx = createContext<{ theme: Theme | null; resolvedTheme: Resolved | undefined; setTheme: (t: Theme) => void }>({ theme: null, resolvedTheme: undefined, setTheme: () => {} });
export const useTheme = () => useContext(Ctx);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme | null>(null);
  const [resolved, setResolved] = useState<Resolved | undefined>(undefined);

  useEffect(() => {
    let t: Theme = "system";
    try {
      const s = localStorage.getItem(THEME_KEY);
      if (s === "light" || s === "dark" || s === "system") t = s;
    } catch {
      /* storage unavailable: keep system */
    }
    setThemeState(t);
  }, []);

  useEffect(() => {
    if (theme === null) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && mq.matches);
      document.documentElement.classList.toggle("dark", dark);
      document.documentElement.style.colorScheme = dark ? "dark" : "light";
      setResolved(dark ? "dark" : "light");
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    try { localStorage.setItem(THEME_KEY, t); } catch { /* ignore */ }
  }, []);

  return <Ctx.Provider value={{ theme, resolvedTheme: resolved, setTheme }}>{children}</Ctx.Provider>;
}
