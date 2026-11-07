import { DataTable } from "@/components/admin/data-table";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthShell } from "@/components/site/auth-shell";
import { PageHero } from "@/components/shared/page-hero";
import { cn } from "@/lib/utils";

/**
 * Loading placeholders that mirror the real UI of each data section.
 * Static parts (titles, table headers, hero) are rendered for real; only the
 * areas that wait for the database are skeletons.
 */

const Sk = Skeleton;
const rows = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ------------------------------------------------------------------ */
/* Shared building blocks                                             */
/* ------------------------------------------------------------------ */

/** Real admin table header + skeleton body rows. `cells` returns one node per column. */
function SkeletonTable({ head, n, cells }: { head: string[]; n: number; cells: () => React.ReactNode[] }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      <DataTable head={head}>
        {rows(n).map((i) => (
          <tr key={i}>
            {cells().map((c, k) => (
              <td key={k}>{c}</td>
            ))}
          </tr>
        ))}
      </DataTable>
    </div>
  );
}

const Thumb = ({ size = "size-10" }: { size?: string }) => <Sk className={cn("shrink-0 rounded-xl", size)} />;
const Badge = () => <Sk className="h-6 w-20 rounded-full" />;

/* ------------------------------------------------------------------ */
/* Admin                                                              */
/* ------------------------------------------------------------------ */

export const AdminOrdersSkeleton = ({ n = 6 }: { n?: number }) => (
  <SkeletonTable
    head={["Order", "Customer", "Type", "Status", "Payment", "Total", "Placed", "Action"]}
    n={n}
    cells={() => [
      <Sk key="a" className="h-4 w-20" />,
      <Sk key="b" className="h-4 w-28" />,
      <Sk key="c" className="h-4 w-14" />,
      <Badge key="d" />,
      <Badge key="e" />,
      <Sk key="f" className="h-4 w-14" />,
      <Sk key="g" className="h-4 w-32" />,
      <Sk key="h" className="h-8 w-24 rounded-md" />,
    ]}
  />
);

export const AdminCustomersSkeleton = ({ n = 5 }: { n?: number }) => (
  <SkeletonTable
    head={["Customer", "Phone", "Orders", "Spent", "Joined", "Status", "Addresses", "Active"]}
    n={n}
    cells={() => [
      <div key="a" className="space-y-1.5">
        <Sk className="h-4 w-32" />
        <Sk className="h-3 w-40" />
      </div>,
      <Sk key="b" className="h-4 w-24" />,
      <Sk key="c" className="h-4 w-8" />,
      <Sk key="d" className="h-4 w-14" />,
      <Sk key="e" className="h-4 w-32" />,
      <Badge key="f" />,
      <Sk key="g" className="h-8 w-20 rounded-md" />,
      <Sk key="h" className="h-6 w-11 rounded-full" />,
    ]}
  />
);

export const AdminProductsSkeleton = ({ n = 6 }: { n?: number }) => (
  <SkeletonTable
    head={["Product", "SKU", "Category", "Price", "Stock", "Active", ""]}
    n={n}
    cells={() => [
      <div key="a" className="flex items-center gap-3">
        <Thumb size="size-11" />
        <Sk className="h-4 w-32" />
      </div>,
      <Sk key="b" className="h-3 w-20" />,
      <Sk key="c" className="h-4 w-24" />,
      <Sk key="d" className="h-4 w-16" />,
      <div key="e" className="flex items-center gap-2">
        <Badge />
        <Sk className="h-3 w-6" />
      </div>,
      <Sk key="f" className="h-6 w-11 rounded-full" />,
      <div key="g" className="flex justify-end gap-1">
        <Sk className="size-9 rounded-md" />
        <Sk className="size-9 rounded-md" />
        <Sk className="size-9 rounded-md" />
      </div>,
    ]}
  />
);

export const AdminInventorySkeleton = ({ n = 6 }: { n?: number }) => (
  <SkeletonTable
    head={["Product", "SKU", "On hand", "Low-stock level", "Status", ""]}
    n={n}
    cells={() => [
      <div key="a" className="flex items-center gap-3">
        <Thumb />
        <Sk className="h-4 w-32" />
      </div>,
      <Sk key="b" className="h-3 w-20" />,
      <Sk key="c" className="h-4 w-8" />,
      <Sk key="d" className="h-4 w-8" />,
      <Badge key="e" />,
      <div key="f" className="flex justify-end">
        <Sk className="h-8 w-16 rounded-md" />
      </div>,
    ]}
  />
);

export const AdminLedgerSkeleton = ({ n = 4 }: { n?: number }) => (
  <SkeletonTable
    head={["When", "Type", "Product", "Qty", "Reason"]}
    n={n}
    cells={() => [
      <Sk key="a" className="h-4 w-32" />,
      <Badge key="b" />,
      <Sk key="c" className="h-4 w-28" />,
      <Sk key="d" className="h-4 w-8" />,
      <Sk key="e" className="h-4 w-28" />,
    ]}
  />
);

/** Categories page is a list (not a table): image, name + counts, badge, actions. */
export const AdminCategoriesSkeleton = ({ n = 6 }: { n?: number }) => (
  <ul
    aria-busy="true"
    aria-label="Loading"
    className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card"
  >
    {rows(n).map((i) => (
      <li key={i} className="flex flex-wrap items-center gap-3 px-5 py-3.5" style={{ paddingLeft: i % 3 === 1 ? "3rem" : undefined }}>
        <span className="flex min-w-0 flex-1 items-center gap-3">
          <Thumb size="size-8" />
          <Sk className="h-4 w-32" />
          <Sk className="ml-3 h-3 w-24" />
        </span>
        <Badge />
        <Sk className="size-9 rounded-md" />
        <Sk className="size-9 rounded-md" />
        <Sk className="size-9 rounded-md" />
      </li>
    ))}
  </ul>
);

/** Admin order detail: progress + items on the left, customer/actions on the right. */
export const AdminOrderDetailSkeleton = () => (
  <div aria-busy="true" aria-label="Loading order" className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="space-y-2">
        <Sk className="h-8 w-48" />
        <Sk className="h-4 w-72" />
      </div>
      <div className="flex gap-2">
        <Badge />
        <Badge />
      </div>
    </div>
    <div className="grid items-start gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <Card className="space-y-4">
          <Sk className="h-5 w-24" />
          <div className="flex gap-3">
            {rows(5).map((i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <Sk className="size-7 rounded-full" />
                <Sk className="h-3 w-16" />
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <Sk className="mb-3 h-5 w-16" />
          <ItemRows n={3} />
          <div className="mt-3 flex justify-between border-t border-border pt-3">
            <Sk className="h-5 w-14" />
            <Sk className="h-5 w-20" />
          </div>
        </Card>
        <Card className="space-y-2">
          <Sk className="mb-1 h-5 w-28" />
          <Sk className="h-3 w-full" />
          <Sk className="h-3 w-5/6" />
        </Card>
      </div>
      <Card className="space-y-4">
        <Sk className="h-5 w-40" />
        <div className="space-y-3">
          {rows(4).map((i) => (
            <div key={i} className="flex justify-between gap-4">
              <Sk className="h-4 w-20" />
              <Sk className="h-4 w-32" />
            </div>
          ))}
        </div>
        <Sk className="h-10 w-full rounded-md" />
        <div className="space-y-2 border-t border-border pt-4">
          <Sk className="h-5 w-16" />
          <Sk className="h-10 w-full rounded-md" />
          <Sk className="h-10 w-full rounded-md" />
        </div>
      </Card>
    </div>
  </div>
);

/** Whole admin content area (used by admin/loading.tsx; the admin shell stays visible). */
export const AdminPageSkeleton = () => (
  <div aria-busy="true" aria-label="Loading page">
    <div className="mb-6 space-y-2">
      <Sk className="h-8 w-48" />
      <Sk className="h-4 w-72" />
    </div>
    <AdminOrdersSkeleton />
  </div>
);

/* ------------------------------------------------------------------ */
/* Customer                                                           */
/* ------------------------------------------------------------------ */

function ItemRows({ n }: { n: number }) {
  return (
    <ul className="space-y-3">
      {rows(n).map((i) => (
        <li key={i} className="flex items-center gap-3">
          <Thumb size="size-12" />
          <span className="flex-1 space-y-1.5">
            <Sk className="h-4 w-40" />
            <Sk className="h-3 w-20" />
          </span>
          <Sk className="h-4 w-14" />
        </li>
      ))}
    </ul>
  );
}

/** Home page: round category cards in a horizontal row. */
export const CategoryScrollSkeleton = ({ n = 6 }: { n?: number }) => (
  <div className="flex gap-4 overflow-hidden pb-3 pt-1" aria-busy="true" aria-label="Loading categories">
    {rows(n).map((i) => (
      <div key={i} className="flex w-[7.5rem] shrink-0 flex-col items-center gap-3 rounded-2xl border border-border bg-card p-4 sm:w-32">
        <Sk className="size-20 rounded-full" />
        <Sk className="h-4 w-16" />
        <Sk className="h-2.5 w-12" />
      </div>
    ))}
  </div>
);

/** Shop sidebar category buttons. */
export const SidebarCategoriesSkeleton = ({ n = 6 }: { n?: number }) => (
  <div aria-busy="true" aria-label="Loading categories">
    {rows(n).map((i) => (
      <div key={i} className={cn("flex items-center justify-between rounded-md px-3 py-2", i % 3 === 1 && "pl-7")}>
        <Sk className="h-4 w-28" />
        <Sk className="h-3 w-5" />
      </div>
    ))}
  </div>
);

/** Cart: image lines on the left, Order Summary card on the right. */
export const CartSkeleton = ({ n = 3 }: { n?: number }) => (
  <div aria-busy="true" aria-label="Loading cart" className="grid items-start gap-7 lg:grid-cols-[1fr_340px]">
    <ul className="divide-y divide-border rounded-2xl border border-border bg-card px-5">
      {rows(n).map((i) => (
        <li key={i} className="grid grid-cols-[88px_1fr] gap-4 py-4">
          <Sk className="h-22 w-full rounded-xl" />
          <div className="space-y-3">
            <div className="flex justify-between gap-3">
              <Sk className="h-4 w-40" />
              <Sk className="h-3 w-14" />
            </div>
            <Sk className="h-3 w-48" />
            <div className="flex items-center justify-between">
              <Sk className="h-10 w-32 rounded-md" />
              <Sk className="h-4 w-14" />
            </div>
          </div>
        </li>
      ))}
    </ul>
    <Card className="space-y-3 p-5">
      <Sk className="h-5 w-32" />
      <div className="flex justify-between"><Sk className="h-4 w-28" /><Sk className="h-4 w-14" /></div>
      <div className="flex justify-between"><Sk className="h-4 w-16" /><Sk className="h-4 w-12" /></div>
      <div className="flex justify-between border-t border-border pt-3"><Sk className="h-5 w-12" /><Sk className="h-5 w-16" /></div>
      <Sk className="h-12 w-full rounded-md" />
      <Sk className="h-10 w-full rounded-md" />
    </Card>
  </div>
);

/** Checkout: method + address cards on the left, summary on the right. */
export const CheckoutSkeleton = () => (
  <div aria-busy="true" aria-label="Loading checkout" className="grid items-start gap-7 lg:grid-cols-[1fr_360px]">
    <div className="space-y-5">
      <Card className="space-y-4">
        <Sk className="h-5 w-36" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Sk className="h-[74px] rounded-xl" />
          <Sk className="h-[74px] rounded-xl" />
        </div>
      </Card>
      <Card className="space-y-3">
        <Sk className="h-5 w-40" />
        <Sk className="h-[72px] rounded-xl" />
        <Sk className="h-[56px] rounded-xl" />
      </Card>
    </div>
    <Card className="space-y-3">
      <Sk className="h-5 w-32" />
      <ItemRows n={2} />
      <div className="flex justify-between border-t border-border pt-3"><Sk className="h-4 w-16" /><Sk className="h-4 w-12" /></div>
      <div className="flex justify-between"><Sk className="h-5 w-12" /><Sk className="h-5 w-16" /></div>
      <Sk className="h-12 w-full rounded-md" />
    </Card>
  </div>
);

/** Saved addresses inside checkout (radio style rows). */
export const AddressOptionsSkeleton = ({ n = 2 }: { n?: number }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Loading addresses">
    {rows(n).map((i) => (
      <div key={i} className="flex items-start gap-3 rounded-xl border-2 border-border p-4">
        <Sk className="mt-1 size-4 rounded-full" />
        <div className="flex-1 space-y-2">
          <Sk className="h-4 w-48" />
          <Sk className="h-3 w-64 max-w-full" />
        </div>
      </div>
    ))}
  </div>
);

/** Address book cards (profile page). */
export const AddressCardsSkeleton = ({ n = 2 }: { n?: number }) => (
  <ul className="grid gap-4 sm:grid-cols-2" aria-busy="true" aria-label="Loading addresses">
    {rows(n).map((i) => (
      <li key={i} className="space-y-2 rounded-2xl border-2 border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <Sk className="h-4 w-24" />
          <Sk className="h-5 w-14 rounded-full" />
        </div>
        <Sk className="h-4 w-44" />
        <Sk className="h-3 w-32" />
        <Sk className="h-3 w-28" />
        <div className="flex gap-4 pt-2">
          <Sk className="h-3 w-8" />
          <Sk className="h-3 w-20" />
          <Sk className="h-3 w-12" />
        </div>
      </li>
    ))}
  </ul>
);

/** Payment page: card form on the left, timer + order lines on the right. */
export const PaymentSkeleton = () => (
  <div aria-busy="true" aria-label="Loading payment" className="grid items-start gap-7 lg:grid-cols-[1fr_360px]">
    <Card className="space-y-4 p-5">
      <div className="flex justify-between"><Sk className="h-5 w-28" /><Sk className="h-6 w-20 rounded-full" /></div>
      <Sk className="aspect-[1.65] max-w-sm rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Sk className="h-11 sm:col-span-2" />
        <Sk className="h-11 sm:col-span-2" />
        <Sk className="h-11" />
        <Sk className="h-11" />
      </div>
      <Sk className="h-12 w-full rounded-md" />
    </Card>
    <Card className="space-y-3 p-5">
      <Sk className="h-12 w-full rounded-lg" />
      <Sk className="h-2 w-full rounded-full" />
      <Sk className="h-5 w-32" />
      <div className="flex justify-between"><Sk className="h-4 w-36" /><Sk className="h-4 w-14" /></div>
      <div className="flex justify-between border-t border-border pt-3"><Sk className="h-5 w-12" /><Sk className="h-5 w-16" /></div>
    </Card>
  </div>
);

/** My Orders: stacked order cards. */
export const OrdersListSkeleton = ({ n = 4 }: { n?: number }) => (
  <ul className="space-y-4" aria-busy="true" aria-label="Loading orders">
    {rows(n).map((i) => (
      <li key={i} className="list-none rounded-2xl border border-border bg-card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Sk className="h-4 w-48" />
          <div className="flex gap-2"><Badge /><Badge /></div>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex">
            {rows(3).map((k) => (
              <Sk key={k} className={cn("size-12 rounded-xl border-2 border-card", k > 0 && "-ml-3")} />
            ))}
          </div>
          <div className="flex-1 space-y-1.5">
            <Sk className="h-4 w-16" />
            <Sk className="h-3 w-14" />
          </div>
          <Sk className="h-5 w-16" />
          <Sk className="h-8 w-28 rounded-md" />
        </div>
      </li>
    ))}
  </ul>
);

/** Customer order detail: status + items on the left, summary on the right. */
export const OrderDetailSkeleton = () => (
  <div aria-busy="true" aria-label="Loading order" className="grid items-start gap-7 lg:grid-cols-[1fr_340px]">
    <div className="space-y-5">
      <Card className="space-y-5">
        <div className="flex justify-between"><Sk className="h-5 w-28" /><div className="flex gap-2"><Badge /><Badge /></div></div>
        <div className="flex gap-3">
          {rows(5).map((i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <Sk className="size-7 rounded-full" />
              <Sk className="h-3 w-14" />
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <Sk className="mb-3 h-5 w-16" />
        <ItemRows n={3} />
      </Card>
    </div>
    <Card className="space-y-3">
      <Sk className="h-5 w-24" />
      <div className="flex justify-between"><Sk className="h-4 w-16" /><Sk className="h-4 w-14" /></div>
      <div className="flex justify-between"><Sk className="h-4 w-16" /><Sk className="h-4 w-12" /></div>
      <div className="flex justify-between border-t border-border pt-3"><Sk className="h-5 w-12" /><Sk className="h-5 w-16" /></div>
      <div className="space-y-2 border-t border-border pt-3">
        <div className="flex justify-between"><Sk className="h-4 w-20" /><Sk className="h-4 w-32" /></div>
        <div className="flex justify-between"><Sk className="h-4 w-16" /><Sk className="h-4 w-24" /></div>
      </div>
      <Sk className="h-12 w-full rounded-md" />
    </Card>
  </div>
);

/** Wishlist rows: image, name/sku/price, buttons. */
export const WishlistSkeleton = ({ n = 3 }: { n?: number }) => (
  <div className="space-y-4" aria-busy="true" aria-label="Loading wishlist">
    <div className="flex items-center justify-between">
      <Sk className="h-4 w-16" />
      <Sk className="h-8 w-20 rounded-md" />
    </div>
    <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
      {rows(n).map((i) => (
        <li key={i} className="flex gap-4 p-4">
          <Sk className="size-20 shrink-0 rounded-xl" />
          <div className="flex flex-1 flex-col gap-2">
            <Sk className="h-4 w-44" />
            <Sk className="h-3 w-20" />
            <Sk className="h-4 w-16" />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Sk className="h-8 w-20 rounded-md" />
            <Sk className="size-9 rounded-md" />
          </div>
        </li>
      ))}
    </ul>
  </div>
);

/** Product detail: big image left, info + buy row right. */
export const ProductDetailSkeleton = () => (
  <div aria-busy="true" aria-label="Loading product" className="mx-auto grid max-w-6xl gap-10 px-5 pt-8 md:grid-cols-2">
    <div className="grid place-items-center rounded-3xl border border-border p-6">
      <Sk className="h-80 w-full rounded-2xl" />
    </div>
    <div className="space-y-4">
      <Sk className="h-4 w-24" />
      <Sk className="h-9 w-3/4" />
      <div className="flex items-center gap-3"><Sk className="h-9 w-28" /><Badge /></div>
      <Sk className="h-4 w-full" />
      <Sk className="h-4 w-5/6" />
      <div className="space-y-2 border-y border-border py-4">
        {rows(4).map((i) => (
          <div key={i} className="flex gap-8"><Sk className="h-4 w-20" /><Sk className="h-4 w-32" /></div>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Sk className="h-10 w-32 rounded-md" />
        <Sk className="h-12 flex-1 rounded-md" />
        <Sk className="size-12 rounded-md" />
      </div>
      <Sk className="h-16 w-full rounded-xl" />
    </div>
  </div>
);

/** Profile page body (sidebar card + form card). Hero is real. */
export const ProfileSkeleton = () => (
  <>
    <PageHero title="My Account" crumbs={[{ label: "My Account" }]} />
    <div aria-busy="true" aria-label="Loading account" className="mx-auto grid max-w-6xl items-start gap-7 px-5 pt-8 lg:grid-cols-[260px_1fr]">
      <Card className="flex flex-col items-center gap-2 text-center">
        <Sk className="size-16 rounded-full" />
        <Sk className="h-4 w-28" />
        <Sk className="mb-3 h-3 w-36" />
        <div className="w-full space-y-1">
          <Sk className="h-10 w-full rounded-lg" />
          <Sk className="h-10 w-full rounded-lg" />
          <Sk className="h-10 w-full rounded-lg" />
        </div>
      </Card>
      <Card className="space-y-4 p-6">
        <Sk className="h-5 w-36" />
        <Sk className="h-11 w-full" />
        <Sk className="h-11 w-full" />
        <Sk className="h-11 w-full" />
        <Sk className="h-10 w-32 rounded-md" />
      </Card>
    </div>
  </>
);

/** Shop page fallback (while search params are read): real hero, sidebar + grid skeleton. */
export const ShopSkeleton = () => (
  <>
    <PageHero title="Shop" crumbs={[{ label: "Shop" }]}>
      <p className="text-sm text-muted-foreground">Fresh organic produce, picked for you.</p>
    </PageHero>
    <div className="mx-auto grid max-w-6xl items-start gap-7 px-5 pt-8 lg:grid-cols-[250px_1fr]">
      <aside className="hidden space-y-6 rounded-2xl border border-border bg-card p-5 lg:block" aria-hidden>
        <div>
          <Sk className="mb-3 h-4 w-24" />
          <SidebarCategoriesSkeleton />
        </div>
        <div className="space-y-2 border-t border-border pt-5">
          <Sk className="h-4 w-20" />
          <div className="flex gap-2"><Sk className="h-11 flex-1" /><Sk className="h-11 flex-1" /></div>
        </div>
      </aside>
      <section className="min-w-0">
        <Sk className="mb-4 h-5 w-56" />
        <div aria-busy="true" aria-label="Loading products" className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {rows(8).map((i) => (
            <div key={i} className="space-y-3 rounded-2xl border border-border p-4">
              <Sk className="h-32 w-full" /><Sk className="h-4 w-3/4" /><Sk className="h-4 w-1/2" /><Sk className="h-9 w-full" />
            </div>
          ))}
        </div>
      </section>
    </div>
  </>
);

/** Login / register fallback: real auth shell, skeleton form. */
export const AuthFormSkeleton = ({ heading, text, fields = 2 }: { heading: string; text: string; fields?: number }) => (
  <AuthShell heading={heading} text={text}>
    <div className="space-y-4" aria-busy="true" aria-label="Loading form">
      <Sk className="h-9 w-40" />
      {rows(fields).map((i) => (
        <div key={i} className="space-y-2">
          <Sk className="h-4 w-20" />
          <Sk className="h-11 w-full" />
        </div>
      ))}
      <Sk className="h-12 w-full rounded-md" />
      <Sk className="mx-auto h-4 w-48" />
    </div>
  </AuthShell>
);
