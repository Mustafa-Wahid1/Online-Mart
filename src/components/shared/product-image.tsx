"use client";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

const PLACEHOLDER = "/images/placeholder.svg";

export function ProductImage({
  src,
  alt,
  className,
  size = 120,
}: {
  src: string;
  alt: string;
  className?: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const resolved = !src || failed ? PLACEHOLDER : src;

  return (
    <div className={cn("grid place-items-center overflow-hidden rounded-xl bg-photo", className)}>
      <Image
        src={resolved}
        alt={alt || "Product"}
        width={size}
        height={size}
        unoptimized
        onError={() => setFailed(true)}
        className="h-auto max-h-full w-auto max-w-full object-contain mix-blend-multiply"
      />
    </div>
  );
}
