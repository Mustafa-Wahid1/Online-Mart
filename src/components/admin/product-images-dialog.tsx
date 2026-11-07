"use client";
import { useRef, useState, type ChangeEvent } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ProductImage } from "@/components/shared/product-image";
import { useDeleteImage, useUploadProductImage } from "@/services/catalog";
import type { ProductView } from "@/types";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 2 * 1024 * 1024; // 2MB per image (same limit as the backend)
const MAX_IMAGES = 8; // same limit as the backend

/**
 * Add / remove the images of ONE product.
 * Images are uploaded one by one with { image, productId }, so the product must already exist.
 * The first image is the product's main image (the one shown in the shop).
 */
export function ProductImagesDialog({
  product,
  open,
  onOpenChange,
}: {
  /** Pass the live product from the query data so the grid refreshes after each change */
  product: ProductView | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const upload = useUploadProductImage();
  const del = useDeleteImage();
  const fileRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const images = product?.images ?? [];
  const busy = !!progress || !!deletingId;
  const room = MAX_IMAGES - images.length;

  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = ""; // allow choosing the same files again
    if (!product || picked.length === 0) return;

    const valid: File[] = [];
    for (const f of picked) {
      if (!ALLOWED_TYPES.includes(f.type)) {
        toast.error(`${f.name}: use JPEG, PNG, WebP or GIF`);
      } else if (f.size > MAX_SIZE) {
        toast.error(`${f.name}: must be under ${Math.round(MAX_SIZE / 1024 / 1024)}MB`);
      } else {
        valid.push(f);
      }
    }
    if (valid.length > room) {
      toast.error(`Only ${MAX_IMAGES} images per product. Extra files were skipped.`);
    }
    const files = valid.slice(0, Math.max(room, 0));
    if (files.length === 0) return;

    let ok = 0;
    setProgress({ done: 0, total: files.length });
    for (const file of files) {
      try {
        await upload.mutateAsync({ productId: product.id, file });
        ok += 1;
      } catch (err) {
        toast.error(`${file.name}: ${err instanceof Error ? err.message : "upload failed"}`);
      }
      setProgress({ done: ok, total: files.length });
    }
    setProgress(null);
    if (ok > 0) toast.success(ok === 1 ? "Image added" : `${ok} images added`);
  };

  const onDelete = async (imageId: string) => {
    setConfirmId(null);
    setDeletingId(imageId);
    try {
      await del.mutateAsync(imageId);
      toast.success("Image deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className="max-w-xl">
        <DialogTitle>Images · {product?.name}</DialogTitle>
        <DialogDescription>
          Add up to {MAX_IMAGES} images (JPEG, PNG, WebP or GIF, max 2MB each). The first image is the
          main image shown in the shop.
        </DialogDescription>

        <div className="mt-4 flex flex-wrap gap-3">
          {images.map((img, idx) => (
            <div key={img.id} className="relative">
              <ProductImage
                src={img.url}
                alt={`${product?.name ?? "Product"} image ${idx + 1}`}
                size={96}
                className="size-24 border border-border"
              />
              {idx === 0 && (
                <span className="absolute left-1 top-1 rounded-md bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                  Main
                </span>
              )}

              {deletingId === img.id ? (
                <span className="absolute inset-0 grid place-items-center rounded-xl bg-background/70">
                  <Loader2 className="size-5 animate-spin" />
                </span>
              ) : confirmId === img.id ? (
                <button
                  type="button"
                  className="absolute inset-x-1 bottom-1 rounded-md bg-destructive px-2 py-1 text-xs font-semibold text-white shadow"
                  onClick={() => onDelete(img.id)}
                  onBlur={() => setConfirmId(null)}
                  autoFocus
                >
                  Delete?
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  aria-label={`Delete image ${idx + 1}`}
                  className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-destructive text-white shadow disabled:opacity-50"
                  onClick={() => setConfirmId(img.id)}
                >
                  <Trash2 className="size-3" />
                </button>
              )}
            </div>
          ))}

          {images.length === 0 && (
            <p className="text-sm text-muted-foreground">No images yet. Add the first one below.</p>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          multiple
          accept={ALLOWED_TYPES.join(",")}
          className="hidden"
          onChange={onFiles}
        />

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">
            {images.length}/{MAX_IMAGES} images
            {progress ? ` · uploading ${Math.min(progress.done + 1, progress.total)} of ${progress.total}…` : ""}
          </span>
          <div className="flex gap-3">
            <Button type="button" variant="outline" disabled={busy} onClick={() => onOpenChange(false)}>
              Done
            </Button>
            <Button type="button" disabled={busy || room <= 0} onClick={() => fileRef.current?.click()}>
              {progress ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              Add images
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
