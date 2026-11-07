import type { Metadata } from "next";
import { getProductPublic } from "@/lib/networking/server";
import { ProductClient } from "./product-client";

type Props = { params: Promise<{ productId: string }> | { productId: string } };

async function resolveParams(params: Props["params"]) {
  return await Promise.resolve(params);
}

/** OG/Twitter need absolute image URLs */
function absoluteImageUrl(src: string): string {
  const v = (src || "").trim();
  if (!v || v.includes("placeholder")) return "";
  if (v.startsWith("http://") || v.startsWith("https://")) return v;
  if (v.startsWith("//")) return `https:${v}`;
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return v.startsWith("/") ? `${site}${v}` : `${site}/${v}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { productId } = await resolveParams(params);
  const p = await getProductPublic(productId);

  if (!p) {
    return {
      title: "Product not found",
      description: "This product is unavailable on OnlineMart.",
    };
  }

  const description =
    (p.description && p.description.trim().slice(0, 160)) ||
    `Buy ${p.name} at OnlineMart.`;

  const imageUrl = absoluteImageUrl(p.image);
  const images = imageUrl ? [{ url: imageUrl, alt: p.name, width: 1200, height: 630 }] : [];

  return {
    title: p.name,
    description,
    openGraph: {
      title: p.name,
      description,
      type: "website",
      images,
    },
    twitter: {
      card: images.length ? "summary_large_image" : "summary",
      title: p.name,
      description,
      images: images.map((i) => i.url),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { productId } = await resolveParams(params);
  return <ProductClient productId={productId} />;
}
