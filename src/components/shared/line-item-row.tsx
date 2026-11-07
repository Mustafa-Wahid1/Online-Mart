import { ProductImage } from "@/components/shared/product-image";
import { cn, money } from "@/lib/utils";

/** Order/cart line: image, name, "qty × price" and line total. `as="li"` for use inside a list. */
export function LineItemRow({ as: Tag = "div", image, name, qty, price, lineTotal, className }: { as?: "div" | "li"; image: string; name: string; qty: number; price: number; lineTotal?: number; className?: string }) {
  return (
    <Tag className={cn("flex items-center gap-3 text-sm", className)}>
      <ProductImage src={image} alt="" size={44} className="size-12 shrink-0 border border-border" />
      <span className="flex-1">
        <b>{name}</b>
        <br />
        <span className="text-xs text-muted-foreground">{qty} × {money(price)}</span>
      </span>
      <b>{money(lineTotal ?? price * qty)}</b>
    </Tag>
  );
}
