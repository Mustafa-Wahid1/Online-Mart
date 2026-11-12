import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Headphones, Leaf, PackageCheck, ShieldCheck, Sprout, Target, Truck, Users } from "lucide-react";
import { PageHero } from "@/components/shared/page-hero";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about OnlineMart — our story, mission and why customers choose us for fresh organic groceries.",
  openGraph: {
    title: "About Us | OnlineMart",
    description: "Learn about OnlineMart — our story, mission and why customers choose us for fresh organic groceries.",
  },
};

const WHY = [
  [Leaf, "100% Organic", "Fresh produce handpicked from trusted local farms."],
  [ShieldCheck, "No Chemicals", "Natural, chemical-free products you can feel good about."],
  [Truck, "Free Delivery", "Delivered to your door or ready for pickup — you choose."],
  [Headphones, "Friendly Support", "A helpful team that is here whenever you need us."],
] as const;

const TEAM = [
  [Sprout, "Sourcing", "Finds and selects the freshest produce from local farms."],
  [PackageCheck, "Packing & Quality", "Checks and packs every order with care."],
  [Truck, "Delivery", "Brings your groceries safely and on time."],
  [Users, "Customer Care", "Answers your questions and makes things right."],
] as const;

const Heading = ({ title, sub }: { title: string; sub: string }) => (
  <Reveal variant="up" className="mb-6 mt-16 text-center">
    <h2 className="title-underline text-2xl font-semibold md:text-3xl">{title}</h2>
    <p className="mt-3 text-sm text-muted-foreground">{sub}</p>
  </Reveal>
);

export default function AboutPage() {
  return (
    <>
      <PageHero title="About Us" crumbs={[{ label: "About Us" }]}>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Fresh, organic food from local farms to your table.</p>
      </PageHero>

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-5 sm:pt-8">
        {/* ---------- OUR STORY ---------- */}
        <div className="grid items-center gap-5 sm:gap-7 md:grid-cols-2">
          <Reveal variant="left">
            <Card className="space-y-4 sm:p-6">
              <span className="inline-flex rounded-full border border-primary/25 bg-soft px-3 py-1 text-xs font-semibold text-primary">Our Story</span>
              <h2 className="text-2xl font-bold text-primary sm:text-3xl">Eat Fresh, Live Healthy</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                OnlineMart started with a simple idea: good food should be easy to get. We saw how hard it was to find genuinely fresh, organic groceries without a long trip to the market, so we built a store that brings them to you.
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Today we work with trusted local farms, handpick produce every day and pack each order fresh. Whether you choose home delivery or store pickup, our goal is the same — quality you can trust, every time.
              </p>
            </Card>
          </Reveal>
          <Reveal variant="right" className="hidden md:block">
            <div className="img-zoom overflow-hidden rounded-2xl border border-border">
              <Image src="/images/hero.jpg" alt="Fresh vegetables in a paper bag" width={471} height={295} className="h-full w-full object-cover" />
            </div>
          </Reveal>
        </div>

        {/* ---------- MISSION & VISION ---------- */}
        <Heading title="Mission & Vision" sub="What drives us every day" />
        <div className="grid gap-5 sm:gap-7 md:grid-cols-2">
          {[
            [Target, "Our Mission", "To make healthy eating simple by delivering 100% organic, farm-fresh groceries at fair prices, with a smooth shopping experience from cart to doorstep."],
            [Eye, "Our Vision", "To be the most trusted neighbourhood grocery — a place where families find fresh, natural food and local farmers grow with us."],
          ].map(([Icon, title, text], i) => {
            const I = Icon as typeof Target;
            return (
              <Reveal key={title as string} variant="up" delay={i * 80}>
                <Card className="card-lift h-full space-y-3 sm:p-6">
                  <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
                    <I className="size-6" />
                  </span>
                  <CardTitle className="text-lg">{title as string}</CardTitle>
                  <p className="text-sm leading-relaxed text-muted-foreground">{text as string}</p>
                </Card>
              </Reveal>
            );
          })}
        </div>

        {/* ---------- WHY CHOOSE US ---------- */}
        <Heading title="Why Choose Us" sub="Quality and care in everything we do" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map(([Icon, title, desc], i) => (
            <Reveal key={title} variant="up" delay={i * 70}>
              <li>
                <Card className="card-lift h-full space-y-3 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/25">
                    <Icon className="size-5" />
                  </span>
                  <CardTitle className="text-primary">{title}</CardTitle>
                  <p className="text-xs leading-relaxed text-muted-foreground">{desc}</p>
                </Card>
              </li>
            </Reveal>
          ))}
        </ul>

        {/* ---------- TEAM ---------- */}
        <Heading title="Our Team" sub="The people behind every fresh order" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map(([Icon, title, desc], i) => (
            <Reveal key={title} variant="up" delay={i * 70}>
              <li className="card-lift flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-bold">{title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ul>

        {/* ---------- CTA ---------- */}
        <Reveal variant="up" className="mt-16">
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-muted p-8 text-center">
            <h3 className="text-2xl font-semibold text-primary">Ready to taste the difference?</h3>
            <p className="max-w-md text-sm text-muted-foreground">Order in minutes — we pack it fresh.</p>
            <Button asChild size="lg" className="uppercase tracking-wide">
              <Link href={routes.shop}>
                Shop now <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </>
  );
}
