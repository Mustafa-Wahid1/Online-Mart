"use client";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Pencil, Plus, RefreshCw, Tags, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { AdminTitle } from "@/components/admin/admin-shell";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ImageUpload, type ImageItem } from "@/components/shared/image-upload";
import { Field } from "@/components/shared/field";
import { RowMenu } from "@/components/shared/row-menu";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { categorySchema, type CategoryForm } from "@/modules/zod";
import {
  useAdminCategories,
  useDeleteCategory,
  useSaveCategory,
  useUploadCategoryImage,
} from "@/services/catalog";
import type { CategoryRow } from "@/types";
import { ProductImage } from "@/components/shared/product-image";
import { AdminCategoriesSkeleton } from "@/components/shared/skeletons";

const PLACEHOLDER = "/images/placeholder.svg";
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_SIZE = 2 * 1024 * 1024; // 2MB (same limit as the backend)
const PAGE_SIZE = 10; // categories (including subcategories) per page

const hasImage = (c: CategoryRow) => !!c.image && c.image !== PLACEHOLDER;

function CategoryDialog({
  cat,
  rows,
  open,
  onOpenChange,
}: {
  cat: CategoryRow | null;
  rows: CategoryRow[];
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const save = useSaveCategory();
  const uploadImage = useUploadCategoryImage();
  const [images, setImages] = useState<ImageItem[]>([]);
  const [imageError, setImageError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", parentId: "", active: true },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: cat?.name ?? "",
        parentId: cat?.parentId ?? "",
        active: cat?.active ?? true,
      });
      // show the current image (edit mode); picking a new one replaces it
      setImageError("");
      setImages(cat && hasImage(cat) ? [{ preview: cat.image!, url: cat.image }] : []);
    }
  }, [open, cat, reset]);

  const parents = rows.filter(
    (r) => r.depth === 0 && r.id !== cat?.id && r.productCount === 0
  );
  const hasKids = (cat?.childCount ?? 0) > 0;
  const busy = save.isPending || uploadImage.isPending;

  const submit = handleSubmit(async (v) => {
    if (images.length === 0) return; // image is required
    try {
      const saved = await save.mutateAsync({
        id: cat?.id,
        name: v.name,
        parentId: v.parentId || null,
        active: v.active,
      });
      // Only a newly chosen file needs uploading (the backend replaces the old image)
      const file = images.find((i) => i.file)?.file;
      if (file) {
        try {
          await uploadImage.mutateAsync({ categoryId: saved.id, file });
          toast.success("Category saved with image");
        } catch (err) {
          toast.error(
            `Category saved, but the image failed: ${err instanceof Error ? err.message : "upload error"}`,
          );
        }
      } else {
        toast.success("Category saved");
      }
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    }
  });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (images.length === 0) setImageError("Image is required");
    return submit(e);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>{cat ? "Edit category" : "New category"}</DialogTitle>
        <DialogDescription>
          Categories can be 2 levels deep. Products live in categories that have no
          subcategories.
        </DialogDescription>
        <form onSubmit={onSubmit} noValidate className="mt-4 space-y-4">
          <Field label="Name" error={errors.name?.message}>
            <Input autoFocus aria-invalid={!!errors.name} {...register("name")} />
          </Field>
          <Field
            label="Parent category"
            hint={
              hasKids
                ? "A category with subcategories stays at the top level."
                : "Only categories without products can have subcategories."
            }
          >
            <Select disabled={hasKids} {...register("parentId")}>
              <option value="">None (top level)</option>
              {parents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>

          <ImageUpload
            value={images}
            onChange={(items) => {
              setImages(items);
              if (items.length > 0) setImageError("");
            }}
            error={imageError}
            // an already-saved image can only be replaced, not removed
            canRemove={(i) => !!i.file}
            disabled={busy}
          />

          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" className="size-4 accent-primary" {...register("active")} />
            Active (visible in the shop)
          </label>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" disabled={busy} onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save category"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminCategoriesPage() {
  const q = useAdminCategories();
  const del = useDeleteCategory();
  const [edit, setEdit] = useState<CategoryRow | null | "new">(null);
  const [remove, setRemove] = useState<CategoryRow | null>(null);
  const uploadImage = useUploadCategoryImage();
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const fileRef = useRef<HTMLInputElement>(null);
  const targetId = useRef<string | null>(null);
  const rows = (q.data ?? []) as CategoryRow[];

  const pickImage = (id: string) => {
    targetId.current = id;
    fileRef.current?.click();
  };

  const onFileChosen = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const id = targetId.current;
    e.target.value = ""; // allow choosing the same file again
    if (!file || !id) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Please choose a JPEG, PNG, WebP or GIF image");
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error(`Image must be under ${Math.round(MAX_SIZE / 1024 / 1024)}MB`);
      return;
    }

    setUploadingId(id);
    try {
      await uploadImage.mutateAsync({ categoryId: id, file });
      toast.success("Image saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept={ALLOWED_TYPES.join(",")}
        className="hidden"
        onChange={onFileChosen}
      />

      <AdminTitle title="Categories" subtitle="Organise the shop in up to 2 levels.">
        <Button type="button" onClick={() => setEdit("new")}>
          <Plus className="size-4" />
          New category
        </Button>
      </AdminTitle>

      <QueryBoundary
        q={q}
        skeleton={<AdminCategoriesSkeleton />}
        isEmpty={(d) => !d || d.length === 0}
        empty={
          <EmptyState
            icon={Tags}
            title="No categories yet"
            description="Create the first category to start adding products."
            action={
              <Button type="button" onClick={() => setEdit("new")}>
                New category
              </Button>
            }
          />
        }
      >
        {(list) => {
          // parents followed by their subcategories, then 10 rows per page
          const ordered = list
            .filter((r) => r.depth === 0)
            .flatMap((p) => [p, ...list.filter((k) => k.parentId === p.id)]);
          const totalPages = Math.max(1, Math.ceil(ordered.length / PAGE_SIZE));
          const current = Math.min(page, totalPages); // e.g. after deleting the last item of a page
          const visible = ordered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
          return (
          <>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {visible
              .map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center gap-3 px-5 py-3.5 hover:bg-muted/50"
                  style={{ paddingLeft: c.depth ? "3rem" : undefined }}
                >
                  <span className="min-w-0 flex-1 flex items-center gap-3">
                    <ProductImage
                      src={c.image || PLACEHOLDER}
                      alt=""
                      size={32}
                      className="size-8 shrink-0 border border-border"
                    />
                    <b className={c.depth ? "font-semibold" : ""}>
                      {c.depth ? "↳ " : ""}
                      {c.name}
                    </b>
                    <span className="ml-3 text-xs text-muted-foreground">
                      {c.productCount} product{c.productCount === 1 ? "" : "s"}
                      {c.childCount ? ` · ${c.childCount} subcategories` : ""}
                    </span>
                  </span>
                  <Badge tone={c.active ? "success" : "neutral"}>
                    {c.active ? "Active" : "Inactive"}
                  </Badge>
                  <RowMenu
                    name={c.name}
                    busy={uploadingId === c.id}
                    items={[
                      hasImage(c)
                        ? { label: "Edit image", icon: RefreshCw, onClick: () => pickImage(c.id) }
                        : { label: "Upload image", icon: ImagePlus, onClick: () => pickImage(c.id) },
                    ]}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Edit ${c.name}`}
                    onClick={() => setEdit(c)}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete ${c.name}`}
                    className="text-destructive"
                    onClick={() => setRemove(c)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </li>
              ))}
          </ul>
          <Pagination page={current} totalPages={totalPages} onChange={setPage} />
          </>
          );
        }}
      </QueryBoundary>

      <CategoryDialog
        cat={edit === "new" ? null : edit}
        rows={rows}
        open={edit !== null}
        onOpenChange={(o) => !o && setEdit(null)}
      />

      <ConfirmDialog
        open={!!remove}
        onOpenChange={(o) => !o && setRemove(null)}
        title={`Delete “${remove?.name}”?`}
        description="You can only delete a category that has no subcategories and no products."
        confirmLabel="Delete"
        loading={del.isPending}
        onConfirm={async () => {
          if (!remove) return;
          try {
            await del.mutateAsync(remove.id);
            toast.success("Category deleted");
          } finally {
            setRemove(null);
          }
        }}
      />
    </>
  );
}
