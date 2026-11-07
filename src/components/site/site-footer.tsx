import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { routes } from "@/lib/routes";

const col = (title: string, links: [string, string][]) => (
  <div>
    <h4 className="mb-3 text-sm font-bold">{title}</h4>
    <ul className="space-y-2 text-sm text-white/80">{links.map(([l, h]) => <li key={l}><Link href={h} className="hover:text-white hover:underline">{l}</Link></li>)}</ul>
  </div>
);

export function SiteFooter() {
  return (
    <footer id="contact" className="mt-16 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div><Logo light /><p className="mt-3 max-w-xs text-sm text-white/80">We deliver 100% organic and fresh products straight to your door.</p></div>
        {col("Quick Links", [["Shop", routes.shop], ["Cart", routes.cart], ["My Orders", routes.orders]])}
        {col("My Account", [["My Profile", routes.profile], ["Addresses", routes.addresses], ["Log in", routes.login]])}
        {col("Help", [["Track an order", routes.orders], ["Create an account", routes.register]])}
      </div>
      <p className="border-t border-white/20 py-4 text-center text-xs text-white/80">© 2026 OnlineMart. All rights reserved.</p>
    </footer>
  );
}
