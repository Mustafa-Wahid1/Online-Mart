"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, HelpCircle, Search } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { Reveal } from "@/components/shared/reveal";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { listFaqs, type FaqItem } from "@/lib/networking/client";
import { cn } from "@/lib/utils";

function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  if (!items.length) return null;
  return (
    <ul className="space-y-2">
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <li key={item.id}>
            <Card className="p-0 overflow-hidden">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : item.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold hover:bg-muted/50"
              >
                <span>{item.question}</span>
                <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
              </button>
              {open && (
                <div className="border-t border-border px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                  {item.answer}
                </div>
              )}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}

export default function FaqPage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string>("");

  const query = useQuery({
    queryKey: ["faqs"],
    queryFn: () => listFaqs(),
    staleTime: 60_000,
  });

  // Only FAQs added by admin (from the API)
  const allFaqs = useMemo<FaqItem[]>(() => query.data ?? [], [query.data]);

  // Categories come from admin's FAQs
  const categories = useMemo(
    () => Array.from(new Set(allFaqs.map((f) => f.category))).sort((a, b) => a.localeCompare(b)),
    [allFaqs]
  );

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return allFaqs.filter((f) => {
      if (category && f.category !== category) return false;
      if (!needle) return true;
      return f.question.toLowerCase().includes(needle) || f.answer.toLowerCase().includes(needle);
    });
  }, [allFaqs, q, category]);

  const grouped = useMemo(() => {
    const map = new Map<string, FaqItem[]>();
    for (const item of items) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries())
      .map(([cat, list]) => ({
        category: cat,
        items: [...list].sort((a, b) => a.order - b.order),
      }))
      .sort((a, b) => a.category.localeCompare(b.category));
  }, [items]);

  const hasNoFaqs = allFaqs.length === 0;

  return (
    <>
      <PageHero title="Frequently Asked Questions" crumbs={[{ label: "FAQ" }]} />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-5">
        {!hasNoFaqs && (
          <Reveal variant="up">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search questions…"
                  className="pl-9"
                  aria-label="Search FAQs"
                />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-11 rounded-md border border-border bg-background px-3 text-sm"
                aria-label="Filter by category"
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </Reveal>
        )}

        {query.isLoading && (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-2xl" />
            ))}
          </div>
        )}

        {query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}

        {!query.isLoading && !query.isError && grouped.length === 0 && (
          <EmptyState
            icon={HelpCircle}
            title={hasNoFaqs ? "No FAQs yet" : "No matching questions"}
            description={
              hasNoFaqs
                ? "Check back soon for answers to common questions."
                : "Try a different search or category."
            }
          />
        )}

        {!query.isLoading &&
          !query.isError &&
          grouped.map((g, idx) => (
            <Reveal key={g.category} variant="up" delay={idx * 40}>
              <section className="space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wide text-primary">{g.category}</h2>
                <FaqAccordion items={g.items} />
              </section>
            </Reveal>
          ))}
      </div>
    </>
  );
}
