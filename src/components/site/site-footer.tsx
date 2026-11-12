import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { routes } from "@/lib/routes";

const linkCls = "hover:text-white hover:underline";

function Col({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-3 text-sm font-bold">{title}</h4>
      <ul className="space-y-2 text-sm text-white/80">{children}</ul>
    </div>
  );
}

function Item({ href, label }: { href: string; label: string }) {
  return (
    <li>
      <Link href={href} className={linkCls}>
        {label}
      </Link>
    </li>
  );
}

export function SiteFooter() {
  return (
    <footer id="contact" className="mt-16 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-3 max-w-xs text-sm text-white/80">
            We deliver 100% organic and fresh products straight to your door.
          </p>
        </div>

        <Col title="Shop">
          <Item href={routes.shop} label="Shop" />
          <Item href={routes.cart} label="Cart" />
          <Item href={routes.orders} label="My Orders" />
          <Item href={routes.wishlist} label="Wishlist" />
        </Col>

        <Col title="Account">
          <Item href={routes.profile} label="My Profile" />
          <Item href={routes.addresses} label="Addresses" />
          <Item href={routes.login} label="Log in" />
          <Item href={routes.register} label="Create an account" />
        </Col>

        <div className="sm:col-span-2 lg:col-span-1">
          <h4 className="mb-3 text-sm font-bold">Help & Info</h4>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-white/80 sm:grid-cols-4 lg:grid-cols-2">
            <Item href={routes.trackOrder} label="Track an order" />
            <Item href={routes.returns} label="Returns" />
            <Item href={routes.faq} label="FAQ" />
            <Item href={routes.contact} label="Contact us" />
            <Item href="/about" label="About Us" />
            <Item href="/shipping-policy" label="Shipping Policy" />
            <Item href="/privacy" label="Privacy Policy" />
            <Item href="/terms" label="Terms & Conditions" />
          </ul>
        </div>
      </div>

      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-4 text-center text-xs text-white/80 sm:flex-row sm:text-left">
          <p>© 2026 OnlineMart. All rights reserved.</p>
          <p className="flex flex-wrap justify-center gap-x-3 gap-y-1">
            <Link href="/privacy" className={linkCls}>
              Privacy
            </Link>
            <span aria-hidden className="text-white/40">
              ·
            </span>
            <Link href="/terms" className={linkCls}>
              Terms
            </Link>
            <span aria-hidden className="text-white/40">
              ·
            </span>
            <Link href={routes.contact} className={linkCls}>
              Contact
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
