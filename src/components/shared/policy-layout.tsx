import Link from "next/link";
import { Mail, Phone, Clock } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { Reveal } from "@/components/shared/reveal";
import { Card } from "@/components/ui/card";
import { COMPANY } from "@/lib/company";

export type PolicySectionData = {
  id: string;
  title: string;
  icon: LucideIcon;
  content: React.ReactNode;
};

const RELATED = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Shipping Policy", href: "/shipping-policy" },
  { label: "About Us", href: "/about" },
];

export const PolicyP = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm leading-relaxed text-muted-foreground">{children}</p>
);

export const PolicyList = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
    {items.map((it, i) => (
      <li key={i} className="flex gap-3">
        <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
        <span>{it}</span>
      </li>
    ))}
  </ul>
);

export function ContactBlock() {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {[
        [Mail, "Email", COMPANY.supportEmail, `mailto:${COMPANY.supportEmail}`],
        [Phone, "Phone", COMPANY.supportPhone, `tel:${COMPANY.supportPhone.replace(/\s/g, "")}`],
        [Clock, "Support hours", COMPANY.supportHours, undefined],
      ].map(([Icon, label, value, href]) => {
        const I = Icon as LucideIcon;
        const inner = (
          <>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <I className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">{label as string}</span>
              <span className="block break-words text-sm font-semibold">{value as string}</span>
            </span>
          </>
        );
        const cls = "flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-3";
        return (
          <li key={label as string}>
            {href ? (
              <a href={href as string} className={`${cls} hover:border-primary/40 hover:text-primary`}>
                {inner}
              </a>
            ) : (
              <div className={cls}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function PolicyPage({
  title,
  intro,
  sections,
  top,
  current,
}: {
  title: string;
  intro: string;
  sections: PolicySectionData[];
  /** Optional highlight block rendered above the sections. */
  top?: React.ReactNode;
  /** Route of this page, hidden from the "More information" list. */
  current: string;
}) {
  return (
    <>
      <PageHero title={title} crumbs={[{ label: title }]}>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{intro}</p>
        <p className="mt-1 text-xs text-muted-foreground">Last updated: {COMPANY.lastUpdated}</p>
      </PageHero>

      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-5 sm:pt-8">
        {top && <div className="mb-6 sm:mb-8">{top}</div>}

        <div className="grid items-start gap-5 sm:gap-7 lg:grid-cols-[260px_1fr]">
          <Reveal as="aside" variant="left" className="space-y-4 lg:sticky lg:top-4">
            <Card className="p-4 sm:p-5">
              <h2 className="text-sm font-bold">On this page</h2>
              <nav aria-label="Page sections" className="mt-3">
                <ol className="space-y-1.5 text-sm">
                  {sections.map((s, i) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className="flex gap-2 rounded-md px-2 py-1.5 text-muted-foreground hover:bg-muted hover:text-primary">
                        <span className="font-semibold text-primary">{i + 1}.</span>
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </Card>
            <Card className="hidden p-4 sm:p-5 lg:block">
              <h2 className="text-sm font-bold">More information</h2>
              <ul className="mt-3 space-y-1.5 text-sm">
                {RELATED.filter((r) => r.href !== current).map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className="block rounded-md px-2 py-1.5 text-muted-foreground hover:bg-muted hover:text-primary">
                      {r.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </Reveal>

          <div className="space-y-5">
            {sections.map((s, i) => {
              const Icon = s.icon;
              return (
                <section key={s.id} id={s.id} className="scroll-mt-24">
                  <Reveal variant="up" delay={Math.min(i, 4) * 40}>
                    <Card className="space-y-4 sm:p-6">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                          <Icon className="size-5" />
                        </span>
                        <h2 className="text-lg font-bold sm:text-xl">
                          <span className="text-primary">{i + 1}.</span> {s.title}
                        </h2>
                      </div>
                      <div className="space-y-3">{s.content}</div>
                    </Card>
                  </Reveal>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
