"use client";
import { useEffect, useState, type FormEvent } from "react";
import { ImagePlus, Images, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { AdminTitle } from "@/components/admin/admin-shell";
import { DataTable } from "@/components/admin/data-table";
import { StockBadge } from "@/components/shared/badges";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Field } from "@/components/shared/field";
import { ImageUpload, type ImageItem } from "@/components/shared/image-upload";
import { Pagination } from "@/components/shared/pagination";
import { ProductImage } from "@/components/shared/product-image";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { RowMenu } from "@/components/shared/row-menu";
import { ProductImagesDialog } from "@/components/admin/product-images-dialog";
import { money } from "@/lib/utils";
import { productSchema, type ProductForm } from "@/modules/zod";
import {
  useAdminCategories,
  useAdminProducts,
  useDeleteImage,
  useDeleteProduct,
  useSaveProduct,
  useUploadProductImage,
  useSetProductActive,
} from "@/services/catalog";
import type { CategoryRow, ProductView } from "@/types";
import { AdminProductsSkeleton } from "@/components/shared/skeletons";

const MAX_IMAGES = 8; // same limit as the backend

const catLabel = (c: CategoryRow, all: CategoryRow[]) =>
  c.parentId ? `${all.find((x) => x.id === c.parentId)?.name} › ${c.name}` : c.name;

function ProductDialog({
  product,
  cats,
  open,
  onOpenChange,
}: {
  product: ProductView | null;
  cats: CategoryRow[];
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const save = useSaveProduct();
  const uploadImage = useUploadProductImage();
  const deleteImage = useDeleteImage();
  const [images, setImages] = useState<ImageItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState("");
  const empty: ProductForm = {
    name: "",
    categoryId: "",
    price: "",
    unit: "kg",
    minQty: "1",
    maxQty: "10",
    description: "",
    active: true,
  };
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductForm>({ resolver: zodResolver(productSchema), defaultValues: empty });

  useEffect(() => {
    if (open) {
      reset(
        product
          ? {
              name: product.name,
              categoryId: product.categoryId,
              price: (product.price / 100).toFixed(2),
              unit: product.unit,
              minQty: String(product.minQty),
              maxQty: String(product.maxQty),
              description: product.description,
              active: product.active,
            }
          : empty,
      );
      setImageError("");
      setImages(
        (product?.images ?? []).map((i) => ({ id: i.id, url: i.url, preview: i.url })),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, product, reset]);

  const leaves = cats.filter((c) => c.childCount === 0 && c.active);

  const submit = handleSubmit(async (v) => {
    if (images.length === 0) return; // at least one image is required
    setSaving(true);
    try {
      const saved = await save.mutateAsync({
        id: product?.id,
        name: v.name,
        categoryId: v.categoryId,
        price: Math.round(Number(v.price) * 100),
        unit: v.unit,
        minQty: Number(v.minQty),
        maxQty: Number(v.maxQty),
        active: v.active,
        description: v.description,
      });
      const productId = saved.id || product?.id;
      let failed = 0;

      if (productId) {
        // 1) remove existing images the admin took out
        const keptIds = new Set(images.map((i) => i.id).filter(Boolean));
        for (const old of product?.images ?? []) {
          if (!keptIds.has(old.id)) {
            try {
              await deleteImage.mutateAsync(old.id);
            } catch {
              failed += 1;
            }
          }
        }
        // 2) upload the newly chosen images (one request per file)
        for (const item of images) {
          if (!item.file) continue;
          try {
            await uploadImage.mutateAsync({ productId, file: item.file });
          } catch (err) {
            failed += 1;
            toast.error(
              `${item.file.name}: ${err instanceof Error ? err.message : "upload failed"}`,
            );
          }
        }
      }

      if (failed > 0) toast.warning("Product saved, but some image changes failed");
      else toast.success(product ? "Product saved" : "Product added");
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (images.length === 0) setImageError("At least one image is required");
    return submit(e);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogTitle>{product ? "Edit product" : "New product"}</DialogTitle>
        <DialogDescription>
          Prices are in pounds. New products start with 0 stock; add stock in Inventory. You can add
          up to {MAX_IMAGES} images; the first one is the main image shown in the shop.
        </DialogDescription>
        <form onSubmit={onSubmit} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Name" className="sm:col-span-2" error={errors.name?.message}>
            <Input autoFocus aria-invalid={!!errors.name} {...register("name")} />
          </Field>
          <Field label="Category (leaf only)" className="sm:col-span-2" error={errors.categoryId?.message}>
            <Select aria-invalid={!!errors.categoryId} {...register("categoryId")}>
              <option value="">Choose a category</option>
              {leaves.map((c) => (
                <option key={c.id} value={c.id}>
                  {catLabel(c, cats)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Price ($)" error={errors.price?.message}>
            <Input inputMode="decimal" placeholder="2.49" aria-invalid={!!errors.price} {...register("price")} />
          </Field>
          <Field label="Unit" error={errors.unit?.message}>
            <Input placeholder="kg" aria-invalid={!!errors.unit} {...register("unit")} />
          </Field>
          <Field label="Min quantity" error={errors.minQty?.message}>
            <Input inputMode="numeric" aria-invalid={!!errors.minQty} {...register("minQty")} />
          </Field>
          <Field label="Max quantity" error={errors.maxQty?.message}>
            <Input inputMode="numeric" aria-invalid={!!errors.maxQty} {...register("maxQty")} />
          </Field>

          <Field label="Description" className="sm:col-span-2">
            <Textarea rows={3} {...register("description")} />
          </Field>
          <div className="sm:col-span-2">
            <ImageUpload
              multiple
              maxItems={MAX_IMAGES}
              value={images}
              onChange={(items) => {
                setImages(items);
                if (items.length > 0) setImageError("");
              }}
              error={imageError}
              disabled={saving}
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
            <input type="checkbox" className="size-4 accent-primary" {...register("active")} />
            Active (visible in the shop)
          </label>
          <div className="flex justify-end gap-3 sm:col-span-2">
            <Button type="button" variant="outline" disabled={saving} onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminProductsPage() {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);
  const cats = useAdminCategories();
  const list = useAdminProducts({ q: term, categoryId: categoryId || undefined, page });
  const del = useDeleteProduct();
  const toggle = useSetProductActive();
  const [edit, setEdit] = useState<ProductView | null | "new">(null);
  const [remove, setRemove] = useState<ProductView | null>(null);
  const [imagesFor, setImagesFor] = useState<string | null>(null);
  const rows = (cats.data ?? []) as CategoryRow[];
  // Read the product from the live list so the images dialog refreshes after every upload/delete
  const imagesProduct = list.data?.data?.find((p) => p.id === imagesFor) ?? null;

  return (
    <>
      <AdminTitle title="Products" subtitle="Manage what the shop sells.">
        <Button type="button" onClick={() => setEdit("new")}>
          <Plus className="size-4" />
          New product
        </Button>
      </AdminTitle>

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search products"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setTerm(q);
                setPage(1);
              }
            }}
          />
        </div>
        <Select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(1);
          }}
          className="w-48"
        >
          <option value="">All categories</option>
          {rows.map((c) => (
            <option key={c.id} value={c.id}>
              {catLabel(c, rows)}
            </option>
          ))}
        </Select>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            setTerm(q);
            setPage(1);
          }}
        >
          Search
        </Button>
      </div>

      <QueryBoundary
        q={list}
        skeleton={<AdminProductsSkeleton />}
        isEmpty={(d) => !d?.data || d.data.length === 0}
        empty={
          <EmptyState
            icon={Package}
            title="No products found"
            description="Try a different search or add a product."
            action={
              <Button type="button" onClick={() => setEdit("new")}>
                New product
              </Button>
            }
          />
        }
      >
        {(d) => (
          <div className="space-y-4">
            <DataTable head={["Product", "SKU", "Category", "Price", "Stock", "Active", ""]}>
              {(d.data ?? []).map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <ProductImage
                        src={p.image}
                        alt=""
                        size={40}
                        className="size-11 shrink-0 border border-border"
                      />
                      <b>{p.name}</b>
                    </div>
                  </td>
                  <td className="font-mono text-xs text-muted-foreground">{p.sku}</td>
                  <td>{p.categoryName}</td>
                  <td className="font-semibold">
                    {money(p.price)} /{p.unit}
                  </td>
                  <td>
                    <StockBadge status={p.stockStatus} />{" "}
                    <span className="ml-1 text-xs text-muted-foreground">{p.qtyOnHand}</span>
                  </td>
                  <td>
                    <Switch
                      checked={p.active}
                      aria-label={`${p.active ? "Deactivate" : "Activate"} ${p.name}`}
                      onCheckedChange={(v) =>
                        toggle.mutate(
                          { id: p.id, active: v },
                          {
                            onSuccess: () =>
                              toast.success(`${p.name} ${v ? "is now visible" : "is hidden"}`),
                          },
                        )
                      }
                    />
                  </td>
                  <td className="whitespace-nowrap text-right">
                    <RowMenu
                      name={p.name}
                      items={[
                        (p.images?.length ?? 0) > 0
                          ? { label: "Manage images", icon: Images, onClick: () => setImagesFor(p.id) }
                          : { label: "Upload images", icon: ImagePlus, onClick: () => setImagesFor(p.id) },
                      ]}
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label={`Edit ${p.name}`}
                      onClick={() => setEdit(p)}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label={`Delete ${p.name}`}
                      className="text-destructive"
                      onClick={() => setRemove(p)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </DataTable>
            <Pagination page={d.meta?.page ?? 1} totalPages={d.meta?.totalPages ?? 1} onChange={setPage} />
          </div>
        )}
      </QueryBoundary>

      <ProductDialog
        product={edit === "new" ? null : edit}
        cats={rows}
        open={edit !== null}
        onOpenChange={(o) => !o && setEdit(null)}
      />
      <ProductImagesDialog
        product={imagesProduct}
        open={imagesFor !== null}
        onOpenChange={(o) => !o && setImagesFor(null)}
      />
      <ConfirmDialog
        open={!!remove}
        onOpenChange={(o) => !o && setRemove(null)}
        title={`Delete “${remove?.name}”?`}
        description="Products that already have orders cannot be deleted. Deactivate them instead."
        confirmLabel="Delete"
        loading={del.isPending}
        onConfirm={async () => {
          if (!remove) return;
          try {
            await del.mutateAsync(remove.id);
            toast.success("Product deleted");
          } finally {
            setRemove(null);
          }
        }}
      />
    </>
  );
}
