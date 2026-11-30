"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Pagination } from "@/components/shared/pagination";
import { Reveal } from "@/components/shared/reveal";
import { PageHero } from "@/components/shared/page-hero";
import { ProductCard } from "@/components/shared/product-card";
import { EmptyState, ProductGridSkeleton, QueryBoundary } from "@/components/shared/states";
import { cn } from "@/lib/utils";
import { useCategories, useProducts } from "@/services/catalog";
import type { ProductQuery } from "@/services/catalog";
import { SidebarCategoriesSkeleton, ShopSkeleton } from "@/components/shared/skeletons";

const SORTS: [NonNullable<ProductQuery["sort"]>, string][] = [["featured", "Featured"], ["price_asc", "Price: low to high"], ["price_desc", "Price: high to low"], ["name", "Name: A to Z"]];

function ShopContent() {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const query: ProductQuery = {
    q: sp.get("q") ?? undefined,
    categoryId: sp.get("category") ?? undefined,
    min: sp.get("min") ? Number(sp.get("min")) : undefined,
    max: sp.get("max") ? Number(sp.get("max")) : undefined,
    inStock: sp.get("stock") === "1",
    sort: (sp.get("sort") as ProductQuery["sort"]) ?? "featured",
    page: Number(sp.get("page") ?? 1),
  };
  const set = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams(sp.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    if (!("page" in patch)) p.delete("page");
    const s = p.toString();
    router.replace(s ? `${path}?${s}` : path, { scroll: false });
  };
  const [min, setMin] = useState(sp.get("min") ?? "");
  const [max, setMax] = useState(sp.get("max") ?? "");
  useEffect(() => {
    const t = setTimeout(() => { if (min !== (sp.get("min") ?? "") || max !== (sp.get("max") ?? "")) set({ min: min || null, max: max || null }); }, 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [min, max]);

  const cats = useCategories();
  const products = useProducts(query);
  const tops = (cats.data ?? []).filter((c) => c.depth === 0);
  const activeCat = (cats.data ?? []).find((c) => c.id === query.categoryId);
  const clear = () => { setMin(""); setMax(""); router.replace(path, { scroll: false }); };
  const catBtn = (id: string | null, label: string, n: number, sub = false) => (
    <button key={id ?? "all"} onClick={() => set({ category: id })} aria-current={(query.categoryId ?? null) === id} className={cn("flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-muted", sub && "pl-7 text-[13px]", (query.categoryId ?? null) === id && "bg-soft font-bold text-primary")}>
      {label}<span className="text-xs text-muted-foreground">{n}</span>
    </button>
  );
  return (
    <>
      <PageHero title={activeCat?.name ?? "Shop"} crumbs={[{ label: activeCat ? "Shop" : "Shop", href: activeCat ? "/shop" : undefined }, ...(activeCat ? [{ label: activeCat.name }] : [])]}><p className="text-sm text-muted-foreground">Fresh organic produce, picked for you.</p></PageHero>
      <div className="mx-auto grid max-w-6xl items-start gap-5 px-4 pt-6 sm:gap-7 sm:px-5 sm:pt-8 lg:grid-cols-[250px_1fr]">
        <Reveal as="aside" variant="left" delay={40} className={cn("space-y-6 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto", !filtersOpen && "hidden lg:block")} aria-label="Filters">
          <div>
            <h2 className="mb-2 text-sm font-bold">Categories</h2>
            <QueryBoundary q={cats} skeleton={<SidebarCategoriesSkeleton />}>
              {(d) => (
                <div>
                  {catBtn(null, "All products", d.filter((c) => c.depth === 0).reduce((a, c) => a + c.productCount, 0))}
                  {d.filter((c) => c.depth === 0).map((c) => (
                    <div key={c.id}>
                      {catBtn(c.id, c.name, c.productCount)}
                      {d.filter((k) => k.parentId === c.id).map((k) => catBtn(k.id, k.name, k.productCount, true))}
                    </div>
                  ))}
                </div>
              )}
            </QueryBoundary>
          </div>
          <div className="border-t border-border pt-5">
            <h2 className="mb-2 text-sm font-bold">Price ($)</h2>
            <div className="flex items-center gap-2">
              <Input type="number" min={0} step={0.5} placeholder="Min" aria-label="Minimum price" value={min} onChange={(e) => setMin(e.target.value)} />
              <span>–</span>
              <Input type="number" min={0} step={0.5} placeholder="Max" aria-label="Maximum price" value={max} onChange={(e) => setMax(e.target.value)} />
            </div>
          </div>
          <div className="border-t border-border pt-5">
            <h2 className="mb-2 text-sm font-bold">Availability</h2>
            <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={!!query.inStock} onChange={(e) => set({ stock: e.target.checked ? "1" : null })} />In stock only</label>
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={clear}>Clear filters</Button>
        </Reveal>

        <Reveal variant="up" delay={80} className="min-w-0">
        <section aria-live="polite">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" className="lg:hidden" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((o) => !o)}><SlidersHorizontal className="size-4" />Filters</Button>
              <span>{products.data ? (products.data.meta.total ? `Showing ${(products.data.meta.page - 1) * products.data.meta.pageSize + 1}–${(products.data.meta.page - 1) * products.data.meta.pageSize + products.data.data.length} of ${products.data.meta.total} products` : "No products") : "Loading products…"}</span>
            </div>
            <label className="flex items-center gap-2">Sort by<Select className="h-10 w-auto" value={query.sort} onChange={(e) => set({ sort: e.target.value })}>{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></label>
          </div>
          <QueryBoundary q={products} skeleton={<ProductGridSkeleton />} isEmpty={(d) => d.data.length === 0} empty={<EmptyState icon={SearchX} title="No products found" description="Try a different search or clear your filters." action={<Button onClick={clear}>Clear filters</Button>} />}>
            {(d) => (
              <div className={cn("transition-opacity", products.isPlaceholderData && "opacity-60")}>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                  {d.data.map((p, i) => (
                    <Reveal key={p.id} variant="up" delay={Math.min(i, 8) * 50}>
                      <ProductCard p={p} />
                    </Reveal>
                  ))}
                </div>
                <Pagination page={d.meta.page} totalPages={d.meta.totalPages} onChange={(n) => set({ page: String(n) })} />
              </div>
            )}
          </QueryBoundary>
          <p className="mt-8 text-xs text-muted-foreground">Looking for something else? <Link href="/" className="underline">Back to home</Link></p>
        </section>
        </Reveal>
      </div>
    </>
  );
}

export default function ShopPage() {
  return <Suspense fallback={<ShopSkeleton />}><ShopContent /></Suspense>;
}
