"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  Boxes,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  RotateCcw,
  ShoppingBag,
  Store,
  Tags,
  Users,
  HelpCircle,
} from "lucide-react";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const NAV = [
  [routes.admin.dashboard, "Dashboard", LayoutDashboard],
  [routes.admin.orders, "Orders", ShoppingBag],
  [routes.admin.returns, "Returns", RotateCcw],
  [routes.admin.contactMessages, "Messages", MessageSquare],
  [routes.admin.faqs, "FAQs", HelpCircle],
  [routes.admin.customers, "Customers", Users],
  [routes.admin.categories, "Categories", Tags],
  [routes.admin.products, "Products", Package],
  [routes.admin.inventory, "Inventory", Boxes],
] as const;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const qc = useQueryClient();
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);

  // Lock document scroll while admin is open — only the content pane may scroll
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 flex flex-col bg-muted/40 md:grid md:grid-cols-[260px_1fr]">
      {/* Sidebar — never scrolls with page content */}
      <aside className="flex min-w-0 shrink-0 flex-col border-b border-border bg-card md:h-full md:border-b-0 md:border-r md:shadow-sm">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border/60 px-5 py-4 md:block">
          <Logo />
          <div className="mt-2 hidden items-center gap-2 md:flex">
            <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary">
              <LayoutDashboard className="size-3.5" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                Admin panel
              </p>
              {user?.name && (
                <p className="truncate text-xs font-medium text-foreground/80">{user.name}</p>
              )}
            </div>
          </div>
          <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground md:hidden">
            Admin
          </span>
        </div>

        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto px-3 py-3 md:min-h-0 md:flex-1 md:flex-col md:overflow-y-auto md:pb-4"
        >
          {NAV.map(([href, label, Icon]) => {
            const active = href === routes.admin.dashboard ? path === href : path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "admin-nav-link flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold",
                  active
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden shrink-0 border-t border-border p-3 md:block">
          <Button asChild variant="ghost" size="sm" className="w-full justify-start">
            <Link href={routes.home}>
              <Store className="size-4" /> View store
            </Link>
          </Button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top bar — fixed, does not scroll */}
        <header className="z-20 flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card/95 px-3 py-2.5 backdrop-blur-md sm:px-4 sm:py-3 md:px-6">
          <p className="hidden text-sm text-muted-foreground sm:block">
            Manage your store in real time
          </p>
          <div className="ml-auto flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="md:hidden">
              <Link href={routes.home}>
                <Store className="size-4" /> Store
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm" className="hidden md:inline-flex">
              <Link href={routes.home}>
                <Store className="size-4" /> View store
              </Link>
            </Button>
            <NotificationBell />
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                logout();
                qc.clear();
                router.push(routes.login);
              }}
            >
              <LogOut className="size-4" /> Log out
            </Button>
          </div>
        </header>

        {/* ONLY this region scrolls; scrollbar hidden */}
        <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {children}
        </div>
      </div>
    </div>
  );
}

/** Kept for backwards compatibility; the component now lives in shared/page-header.tsx. */
export { PageHeader as AdminTitle } from "@/components/shared/page-header";