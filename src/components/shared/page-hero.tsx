"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";

export function PageHero({
  title,
  crumbs = [],
  children,
}: {
  title: string;
  crumbs?: { label: string; href?: string }[];
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden hero-mesh">
      <span
        aria-hidden
        className="absolute -right-10 -top-16 size-56 animate-blob rounded-full bg-primary/15 blur-2xl"
      />
      <span
        aria-hidden
        className="absolute -bottom-20 left-10 size-40 animate-blob rounded-full bg-ring/20 blur-2xl [animation-delay:1.5s]"
      />
      <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-5 sm:py-8">
        <Reveal variant="fade" delay={0}>
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground"
          >
            <Link href="/" className="hover:text-primary">
              Home
            </Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex items-center gap-1">
                <ChevronRight className="size-3" />
                {c.href ? (
                  <Link href={c.href} className="hover:text-primary">
                    {c.label}
                  </Link>
                ) : (
                  <span>{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        </Reveal>
        <Reveal variant="up" delay={60}>
          <h1 className="mt-1 text-2xl font-bold text-primary sm:text-3xl md:text-4xl">{title}</h1>
        </Reveal>
        {children}
      </div>
    </section>
  );
}
