import type { Metadata } from "next";
import { Clock, MapPin, PackageSearch, Store, Truck, Wallet, Mail } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { ContactBlock, PolicyList, PolicyP, PolicyPage, type PolicySectionData } from "@/components/shared/policy-layout";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Delivery areas, charges, delivery times and order tracking at OnlineMart.",
  openGraph: {
    title: "Shipping Policy | OnlineMart",
    description: "Delivery areas, charges, delivery times and order tracking at OnlineMart.",
  },
};

const HIGHLIGHTS = [
  [Truck, "Free Delivery", "On every order"],
  [Clock, "Evening Slots", "5 PM to 8 PM"],
  [Store, "Free Pickup", "Collect from our store"],
  [PackageSearch, "Order Tracking", "Live status in My Orders"],
] as const;

const SECTIONS: PolicySectionData[] = [
  {
    id: "delivery-areas",
    title: "Delivery Areas",
    icon: MapPin,
    content: (
      <>
        <PolicyP>We deliver fresh groceries to addresses within our service area. Enter your address at checkout and we will confirm whether we can deliver to you.</PolicyP>
        <PolicyP>If your area is not covered yet, you can still choose store pickup at no cost.</PolicyP>
      </>
    ),
  },
  {
    id: "shipping-charges",
    title: "Shipping Charges",
    icon: Wallet,
    content: (
      <>
        <PolicyList
          items={[
            <><b className="text-foreground">Home delivery:</b> free on every order.</>,
            <><b className="text-foreground">Store pickup:</b> free of charge.</>,
            "The shipping amount is always shown in your cart and at checkout before you pay, so there are no surprises.",
          ]}
        />
      </>
    ),
  },
  {
    id: "delivery-time",
    title: "Delivery Time",
    icon: Clock,
    content: (
      <>
        <PolicyP>At checkout you choose a delivery or pickup time slot: 5 PM, 6 PM, 7 PM or 8 PM. Same-day slots close shortly before the slot begins, so later slots are shown for orders placed close to the evening.</PolicyP>
        <PolicyList
          items={[
            "Your order is packed fresh once payment is confirmed.",
            "Delivery may be delayed by weather, traffic or other circumstances outside our control. We will do our best to keep you informed.",
            "Please keep your phone nearby so our rider can reach you.",
          ]}
        />
      </>
    ),
  },
  {
    id: "order-tracking",
    title: "Order Tracking",
    icon: PackageSearch,
    content: (
      <>
        <PolicyP>Log in and open <a href="/orders" className="font-semibold text-primary underline">My Orders</a> to follow your order from confirmation to processing, ready for delivery or pickup, and delivered. You will also receive notifications as the status changes.</PolicyP>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    icon: Mail,
    content: (
      <>
        <PolicyP>Missing, damaged or delayed order? Reach out and we will sort it out quickly:</PolicyP>
        <ContactBlock />
      </>
    ),
  },
];

const Highlights = () => (
  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    {HIGHLIGHTS.map(([Icon, title, desc], i) => (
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
);

export default function ShippingPolicyPage() {
  return (
    <PolicyPage
      title="Shipping Policy"
      intro="Fresh groceries, delivered to your door or ready for pickup. Here is everything you need to know about getting your order."
      sections={SECTIONS}
      top={<Highlights />}
      current="/shipping-policy"
    />
  );
}
