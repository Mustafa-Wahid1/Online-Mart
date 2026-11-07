"use client";

import { useRef, useState, useEffect } from "react";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { ProductImage } from "@/components/shared/product-image";
import { cn } from "@/lib/utils";

export type ImageItem = {
  file?: File;
  preview: string;
  /** Already uploaded URL (edit mode) */
  url?: string;
  /** Image document id of an already uploaded image (needed to delete it) */
  id?: string;
};

type Props = {
  value: ImageItem[];
  onChange: (items: ImageItem[]) => void;
  multiple?: boolean;
  disableAfterSelect?: boolean;
  maxSize?: number;
  /** Max number of images when multiple */
  maxItems?: number;
  /** Return false to hide the remove (X) button of an item */
  canRemove?: (item: ImageItem) => boolean;
  error?: string;
  disabled?: boolean;
  className?: string;
};

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

export function ImageUpload({
  value,
  onChange,
  multiple = false,
  disableAfterSelect = false,
  maxSize = 2 * 1024 * 1024,
  maxItems,
  canRemove,
  error,
  disabled = false,
  className,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreviews, setLocalPreviews] = useState<string[]>([]);

  useEffect(() => {
    return () => {
      localPreviews.forEach((p) => {
        if (p.startsWith("blob:")) URL.revokeObjectURL(p);
      });
    };
  }, [localPreviews]);

  const hasImage = value.length > 0;
  const isDisabled =
    disabled ||
    (disableAfterSelect && hasImage && !multiple) ||
    (!!maxItems && multiple && value.length >= maxItems);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const selected = Array.from(files);
    const valid: ImageItem[] = [];

    for (const file of selected) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please choose an image file (JPEG, PNG, WebP, GIF)");
        continue;
      }
      if (file.size > maxSize) {
        toast.error(`Image must be under ${Math.round(maxSize / 1024 / 1024)}MB`);
        continue;
      }
      const preview = URL.createObjectURL(file);
      valid.push({ file, preview });
    }

    if (maxItems && multiple) {
      const room = Math.max(maxItems - value.length, 0);
      if (valid.length > room) {
        toast.error(`Only ${maxItems} images allowed. Extra files were skipped.`);
        valid.slice(room).forEach((v) => URL.revokeObjectURL(v.preview));
        valid.splice(room);
      }
    }

    if (valid.length === 0) return;

    setLocalPreviews((prev) => [...prev, ...valid.map((v) => v.preview)]);

    if (multiple) {
      onChange([...value, ...valid]);
    } else {
      value.forEach((v) => {
        if (v.preview.startsWith("blob:")) URL.revokeObjectURL(v.preview);
      });
      onChange(valid.slice(0, 1));
    }

    if (inputRef.current) inputRef.current.value = "";
  };

  const removeAt = (index: number) => {
    const item = value[index];
    if (item?.preview.startsWith("blob:")) {
      URL.revokeObjectURL(item.preview);
    }
    const next = value.filter((_, i) => i !== index);
    onChange(next);
  };

  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-sm font-semibold">
        {multiple ? "Images" : "Image"}
        {error && <span className="ml-2 text-xs font-normal text-destructive">{error}</span>}
      </p>

      <div className="flex flex-wrap items-start gap-4">
        {value.map((item, idx) => (
          <div key={idx} className="relative">
            <ProductImage
              src={item.preview || item.url || "/images/placeholder.svg"}
              alt={`Preview ${idx + 1}`}
              size={64}
              className="size-16 border border-border"
            />
            {!disabled && (canRemove ? canRemove(item) : true) && (
              <button
                type="button"
                onClick={() => removeAt(idx)}
                className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-destructive text-white shadow"
                aria-label="Remove image"
              >
                <X className="size-3" />
              </button>
            )}
          </div>
        ))}

        <div className="flex flex-col gap-2">
          <label
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-muted px-4 py-2 text-sm font-semibold hover:bg-soft",
              isDisabled && "pointer-events-none cursor-not-allowed opacity-50",
            )}
          >
            <Upload className="size-4" />
            {multiple ? "Add images" : hasImage ? "Change image" : "Choose image"}
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              multiple={multiple}
              className="hidden"
              disabled={isDisabled}
              onChange={(e) => handleFiles(e.target.files)}
            />
          </label>
          <span className="text-xs text-muted-foreground">
            JPEG, PNG, WebP or GIF · max {Math.round(maxSize / 1024 / 1024)}MB
            {multiple ? ` · up to ${maxItems ?? 8} images` : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

export async function uploadPendingImages(
  items: ImageItem[],
  uploadFn: (file: File) => Promise<string>,
): Promise<string[]> {
  const results: string[] = [];

  for (const item of items) {
    if (item.url) {
      results.push(item.url);
      continue;
    }
    if (item.file) {
      const url = await uploadFn(item.file);
      results.push(url);
    }
  }

  return results;
}
