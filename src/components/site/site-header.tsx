"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, Heart, LayoutDashboard, LogOut, MapPin, Package, Search, ShoppingCart, User, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/site/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { useHydrated } from "@/hooks/use-hydrated";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useCart } from "@/services/cart";
import { useWishlist } from "@/services/wishlist";
import { useCategories } from "@/services/catalog";
import { useAuthStore } from "@/stores/auth-store";

function AccountMenu() {
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const qc = useQueryClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", click); document.removeEventListener("keydown", key); };
  }, []);
  if (!hydrated) return <Skeleton className="size-9 rounded-full" />;
  if (!user) return <Link href={routes.login} aria-label="Log in or register" className="grid size-10 place-items-center rounded-md hover:bg-muted"><User className="size-5" /></Link>;
  const item = "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted hover:text-primary";
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} aria-label="Account menu" className="grid size-9 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{user.name.trim()[0]?.toUpperCase()}</button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-30 w-52 rounded-xl border border-border bg-card p-2 shadow-lg" onClick={() => setOpen(false)}>
          <p className="border-b border-border px-3 pb-2 pt-1 text-sm font-bold">Hi, {user.name.split(" ")[0]}</p>
          {user.role === "ADMIN" ? (
            <Link role="menuitem" className={item} href={routes.admin.dashboard}><LayoutDashboard className="size-4" />Admin dashboard</Link>
          ) : (
            <>
              <Link role="menuitem" className={item} href={routes.profile}><UserRound className="size-4" />My profile</Link>
              <Link role="menuitem" className={item} href={routes.addresses}><MapPin className="size-4" />Addresses</Link>
              <Link role="menuitem" className={item} href={routes.orders}><Package className="size-4" />My orders</Link>
              <Link role="menuitem" className={item} href={routes.wishlist}><Heart className="size-4" />Wishlist</Link>
            </>
          )}
          <button role="menuitem" className={item} onClick={() => { logout(); qc.clear(); toast("You are logged out"); router.push(routes.home); }}><LogOut className="size-4" />Log out</button>
        </div>
      )}
    </div>
  );
}

function CartLink() {
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const cart = useCart();
  const count = (cart.data ?? []).reduce((a, l) => a + l.qty, 0);
  if (!hydrated) return <Skeleton className="size-10 rounded-md" />;
  if (user?.role === "ADMIN") return null;
  return (
    <Link href={routes.cart} aria-label={`Cart, ${count} items`} className="relative grid size-10 place-items-center rounded-md hover:bg-muted">
      <ShoppingCart className="size-5" />
      {user && cart.isPending ? (
        <Skeleton className="absolute -right-0.5 -top-0.5 size-5 rounded-full" />
      ) : (
        <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{user ? count : 0}</span>
      )}
    </Link>
  );
}

function WishlistLink() {
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const wishlist = useWishlist();
  const count = (wishlist.data?.items ?? []).length;
  if (!hydrated) return <Skeleton className="size-10 rounded-md" />;
  if (user?.role === "ADMIN") return null;
  return (
    <Link href={routes.wishlist} aria-label={`Wishlist, ${count} items`} className="relative grid size-10 place-items-center rounded-md hover:bg-muted">
      <Heart className="size-5" />
      {user && wishlist.isPending && <Skeleton className="absolute -right-0.5 -top-0.5 size-5 rounded-full" />}
      {user && count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">{count}</span>
      )}
    </Link>
  );
}

/** Themed replacement for the native category <select> (native option hover can't be styled). */
function CategoryPicker({ value, onChange, options, className }: { value: string; onChange: (v: string) => void; options: { id: string; name: string }[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", click); document.removeEventListener("keydown", key); };
  }, []);
  const all = [{ id: "", name: "All Categories" }, ...options];
  const current = all.find((o) => o.id === value) ?? all[0];
  return (
    <div ref={ref} className={cn("relative", className)}>
      <button type="button" aria-label="Category" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5 rounded-l-[5px] border-r border-border px-3 text-xs transition-colors hover:bg-soft">
        <span className="max-w-32 truncate">{current.name}</span>
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul role="listbox" aria-label="Category" className="absolute left-0 top-full z-30 mt-1 max-h-72 min-w-48 overflow-auto rounded-xl border border-border bg-card p-1.5 shadow-lg">
          {all.map((o) => (
            <li key={o.id || "all"} role="presentation">
              <button type="button" role="option" aria-selected={o.id === value} onClick={() => { onChange(o.id); setOpen(false); }} className={cn("flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-xs transition-colors hover:bg-soft hover:text-primary", o.id === value && "bg-soft/60 font-semibold text-primary")}>
                {o.name}
                {o.id === value && <Check className="size-3.5" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SiteHeader() {
  const router = useRouter();
  const path = usePathname();
  const cats = useCategories();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const tops = (cats.data ?? []).filter((c) => c.depth === 0);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (cat) p.set("category", cat);
    const s = p.toString();
    router.push(s ? `${routes.shop}?${s}` : routes.shop);
  };
  const links = [
    ["Home", routes.home],
    ["Shop", routes.shop],
    ["My Orders", routes.orders],
    ["Profile", routes.profile],
    ["Track Order", routes.trackOrder],
    ["Returns", routes.returns],
    ["FAQ", routes.faq],
    ["Contact Us", routes.contact],
  ] as const;
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 sm:gap-x-6 sm:gap-y-3 sm:px-5 sm:py-3">
        <Logo />
        <form onSubmit={submit} role="search" className="order-3 flex w-full rounded-md border border-border bg-card focus-within:border-primary focus-within:ring-4 focus-within:ring-ring/30 md:order-none md:mx-auto md:w-auto md:flex-1 md:max-w-xl">
          {cats.isPending && <div className="hidden items-center border-r border-border px-3 sm:flex"><Skeleton className="h-4 w-24" /></div>}
          <CategoryPicker value={cat} onChange={setCat} options={tops} className={cats.isPending ? "hidden" : "hidden sm:flex"} />
          <input aria-label="Search products" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground sm:h-11" />
          <button aria-label="Search" className="grid w-11 place-items-center rounded-r-[5px] bg-primary text-primary-foreground hover:bg-primary-hover sm:w-12"><Search className="size-5" /></button>
        </form>
        <div className="ml-auto flex items-center gap-0.5 sm:gap-1 md:ml-0"><ThemeToggle /><WishlistLink />
        <CartLink /><NotificationBell /><AccountMenu /></div>
      </div>
      <nav aria-label="Main" className="mx-auto flex max-w-6xl gap-4 overflow-x-auto px-4 text-sm font-semibold sm:gap-7 sm:px-5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {links.map(([l, h]) => {
          const on = h === "/" ? path === "/" : path.startsWith(h);
          return <Link key={h} href={h} className={cn("whitespace-nowrap border-b-2 py-2.5 transition-colors hover:text-primary sm:py-3", on ? "border-primary text-primary" : "border-transparent")}>{l}</Link>;
        })}
      </nav>
    </header>
  );
}
