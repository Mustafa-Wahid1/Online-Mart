"use client";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  CreditCard,
  Leaf,
  ShieldCheck,
  Truck,
  Headphones,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/shared/product-card";
import { ProductGridSkeleton, QueryBoundary } from "@/components/shared/states";
import { Reveal } from "@/components/shared/reveal";
import { routes } from "@/lib/routes";
import { useCategories, useProducts } from "@/services/catalog";
import { cn } from "@/lib/utils";
import { CategoryScrollSkeleton } from "@/components/shared/skeletons";

const CAT_IMG: Record<string, string> = {
  "c-fruits": "c_fruits",
  "c-veg": "c_veg",
  "c-dairy": "c_eggs",
  "c-pot": "c_potato",
  "c-nuts": "c_nuts",
  "c-herbs": "c_herbs",
};

const hasRealImage = (img?: string) => !!img && img !== "/images/placeholder.svg";

const FEATURES = [
  [Truck, "Free Delivery", "On every order"],
  [Leaf, "100% Organic", "Quality you can trust"],
  [CreditCard, "Secure Payment", "Pay within 5 minutes"],
  [Clock, "Pickup or Delivery", "Choose what suits you"],
] as const;

const TRUST = [
  [Leaf, "Farm Fresh", "Handpicked everyday from local farms"],
  [ShieldCheck, "No Chemicals", "100% natural & chemical free"],
  [Truck, "Fast Delivery", "Get your order quickly at home"],
  [Headphones, "24/7 Support", "We're here to help you anytime"],
] as const;

const maskRight =
  "[mask-image:linear-gradient(to_right,transparent,black_22%)]";
const maskLeft =
  "[mask-image:linear-gradient(to_left,black_70%,transparent)]";

export default function HomePage() {
  const cats = useCategories();
  const best = useProducts({ pageSize: 6 });

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden hero-mesh">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 top-10 size-72 animate-blob bg-primary/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 bottom-0 size-80 animate-blob bg-ring/20 blur-3xl [animation-delay:2s]"
        />

        <div className="relative mx-auto grid max-w-6xl items-center px-4 sm:px-5 md:grid-cols-2">
          <div className="relative z-10 space-y-5 py-14 md:py-16">
            <Reveal variant="up" delay={0}>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card/80 px-3 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur">
                <Sparkles className="size-3.5" />
                Fresh · Organic · Local
              </span>
            </Reveal>
            <Reveal variant="up" delay={80}>
              <h2 className="text-xl font-medium text-muted-foreground md:text-2xl">
                Eat Fresh, Live Healthy
              </h2>
            </Reveal>
            <Reveal variant="up" delay={140}>
              <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-primary sm:text-4xl md:text-5xl">
                100% Organic Foods Straight to Your Home
              </h1>
            </Reveal>
            <Reveal variant="up" delay={200}>
              <p className="max-w-md text-muted-foreground">
                Handpicked fresh produce from trusted farms. Healthy choice for a
                better you — order in minutes, we pack it fresh.
              </p>
            </Reveal>
            <Reveal variant="up" delay={280}>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button asChild size="lg" className="animate-pulse-soft uppercase tracking-wide">
                  <Link href={routes.shop}>
                    Shop now <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="uppercase tracking-wide">
                  <Link href={routes.shop}>Browse categories</Link>
                </Button>
              </div>
            </Reveal>
          </div>
        </div>

        <div
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 hidden w-[54%] md:block",
            maskRight,
          )}
        >
          <div className="animate-float size-full">
            <Image
              src="/images/hero.jpg"
              alt="Woman holding a paper bag of fresh vegetables"
              width={471}
              height={295}
              priority
              className="size-full object-cover object-left"
            />
          </div>
        </div>
      </section>

      {/* ---------- FEATURE STRIP ---------- */}
      <div className="mx-auto max-w-6xl px-4 sm:px-5">
        <ul className="relative z-10 -mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([Icon, title, desc], i) => (
            <Reveal key={title} variant="up" delay={i * 70}>
              <li className="card-lift flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-bold">{title}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>

      {/* ---------- CATEGORIES ---------- */}
      <div className="mx-auto max-w-6xl px-4 sm:px-5">
        <Reveal variant="up" className="mb-6 mt-16 text-center">
          <h2 className="title-underline text-2xl font-semibold md:text-3xl">
            Shop by Category
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Fresh picks for every corner of your kitchen
          </p>
        </Reveal>

        <QueryBoundary q={cats} skeleton={<CategoryScrollSkeleton />}>
          {(list) => {
            const all = list ?? [];
            // Categories without an image are hidden on the home page only
            // (old categories with a local CAT_IMG fallback still show).
            const tops = all.filter(
              (c) => c.depth === 0 && (hasRealImage(c.image) || !!CAT_IMG[c.id]),
            );
            // Parent categories often have products only in children —
            // sum own + direct children so the count is accurate.
            const totalCount = (c: (typeof tops)[number]) =>
              (c.productCount ?? 0) +
              all
                .filter((k) => k.parentId === c.id)
                .reduce((sum, k) => sum + (k.productCount ?? 0), 0);
            // Duplicate list for seamless infinite marquee loop
            const loop = tops.length > 0 ? [...tops, ...tops] : [];
            return (
              <div className="category-marquee relative overflow-hidden pb-3 pt-1" role="list" aria-label="Product categories">
                <div className="category-marquee-track flex w-max gap-4">
                  {loop.map((c, i) => {
                    const fallback = CAT_IMG[c.id];
                    const src =
                      (c.image && c.image !== "/images/placeholder.svg" ? c.image : null) ||
                      (fallback ? `/images/${fallback}.jpg` : "/images/placeholder.svg");
                    // Second half is aria-hidden duplicate for the loop
                    const isDup = i >= tops.length;
                    const count = totalCount(c);
                    return (
                      <Link
                        key={`${c.id}-${i}`}
                        href={`${routes.shop}?category=${c.id}`}
                        className="card-lift img-zoom group flex w-[7.5rem] shrink-0 flex-col items-center gap-3 rounded-2xl border border-border bg-card p-4 text-center sm:w-32"
                        role={isDup ? undefined : "listitem"}
                        aria-hidden={isDup || undefined}
                        tabIndex={isDup ? -1 : undefined}
                      >
                        <div className="relative size-20 overflow-hidden rounded-full bg-muted ring-2 ring-primary/10 transition group-hover:ring-primary/40">
                          <Image
                            src={src}
                            alt={isDup ? "" : c.name}
                            width={80}
                            height={80}
                            className="size-full object-cover"
                            unoptimized
                          />
                        </div>
                        <span className="line-clamp-2 text-sm font-semibold group-hover:text-primary">
                          {c.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {count} items
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          }}
        </QueryBoundary>
      </div>

      {/* ---------- PROMO BAND ---------- */}
      <section className="relative mt-16 overflow-hidden bg-muted">
        <div
          className={cn(
            "absolute inset-y-0 left-0 hidden w-[46%] md:block",
            "[mask-image:linear-gradient(to_right,black_75%,transparent)]",
          )}
        >
          <Image
            src="/images/hero.jpg"
            alt="Fresh vegetables on a table"
            width={500}
            height={320}
            className="size-full object-cover"
          />
        </div>
        <div className="relative mx-auto grid min-h-56 max-w-6xl items-center px-4 sm:px-5 md:grid-cols-2">
          <div className="hidden md:block" />
          <Reveal variant="left" className="py-12">
            <p className="text-2xl font-semibold italic text-primary">Fresh this week</p>
            <h3 className="mt-1 text-3xl font-medium leading-snug">
              Pick up or get it{" "}
              <b className="text-4xl font-extrabold text-primary">delivered</b>
            </h3>
            <p className="mb-5 mt-2 font-medium text-muted-foreground">
              Order in minutes, we pack it fresh.
            </p>
            <Button asChild size="lg" className="uppercase tracking-wide">
              <Link href={routes.shop}>
                Shop now <ArrowRight className="size-4" />
              </Link>
            </Button>
          </Reveal>
        </div>
      </section>

      {/* ---------- BEST SELLERS ---------- */}
      <div className="mx-auto max-w-6xl px-4 sm:px-5">
        <Reveal variant="up" className="mb-6 mt-16 text-center">
          <h2 className="title-underline text-2xl font-semibold md:text-3xl">
            Best Sellers
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            What everyone is adding to their cart
          </p>
        </Reveal>

        <QueryBoundary q={best} skeleton={<ProductGridSkeleton n={6} />}>
          {(d) => (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {d.data.map((p, i) => (
                <Reveal key={p.id} variant="up" delay={i * 55}>
                  <ProductCard p={p} />
                </Reveal>
              ))}
            </div>
          )}
        </QueryBoundary>
      </div>

      {/* ---------- KIDS BANNER ---------- */}
      <section className="relative mt-16 overflow-hidden bg-muted">
        <Image
          src="/images/kids.jpg"
          alt="Boy enjoying fresh vegetables"
          width={471}
          height={152}
          className={cn(
            "absolute inset-y-0 right-0 hidden h-full w-[54%] object-cover object-bottom md:block",
            maskLeft,
          )}
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-5 py-14">
          <Reveal variant="right" className="max-w-md">
            <h3 className="text-3xl font-semibold leading-tight text-primary md:text-4xl">
              Healthy Kids,
              <br />
              Fresh Outside
            </h3>
            <p className="mb-5 mt-3 text-muted-foreground">
              Nutritious food for a stronger and healthier future.
            </p>
            <Button asChild size="lg" className="uppercase tracking-wide">
              <Link href={routes.shop}>
                Shop now <ArrowRight className="size-4" />
              </Link>
            </Button>
          </Reveal>
        </div>
      </section>

      {/* ---------- TRUST ---------- */}
      <div className="mx-auto max-w-6xl px-4 sm:px-5 pb-16">
        <Reveal variant="up" className="mt-16">
          <ul className="grid overflow-hidden rounded-2xl border border-border bg-card shadow-sm sm:grid-cols-2 lg:grid-cols-4">
            {TRUST.map(([Icon, t, d], i) => (
              <li
                key={t}
                className={cn(
                  "flex items-center gap-4 p-5 transition-colors hover:bg-muted/60",
                  i > 0 && "border-t border-border sm:border-t-0 sm:border-l",
                  i === 2 && "lg:border-l",
                )}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/25">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-primary">{t}</p>
                  <p className="text-xs text-muted-foreground">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </>
  );
}
