import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse groceries — fruits, vegetables, dairy and more at OnlineMart.",
  openGraph: {
    title: "Shop | OnlineMart",
    description: "Browse groceries — fruits, vegetables, dairy and more at OnlineMart.",
  },
};

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
