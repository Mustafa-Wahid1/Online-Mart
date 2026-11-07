"use client";
import { useEffect, useState } from "react";
import { Loader2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export type RowMenuItem = {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
};

/**
 * 3-dots (⋮) menu for list/table rows.
 * Uses fixed positioning so the menu is never clipped by an overflow-hidden parent.
 */
export function RowMenu({
  name,
  items,
  busy = false,
}: {
  /** Used for the aria-label, e.g. the category or product name */
  name: string;
  items: RowMenuItem[];
  /** Shows a spinner and disables the button (e.g. while uploading) */
  busy?: boolean;
}) {
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [pos]);

  return (
    <>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        disabled={busy}
        aria-label={`More actions for ${name}`}
        aria-haspopup="menu"
        aria-expanded={!!pos}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPos({ top: r.bottom + 4, right: window.innerWidth - r.right });
        }}
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          // three vertical dots (inline SVG: no icon-library dependency)
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="5" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="12" cy="19" r="2" />
          </svg>
        )}
      </Button>

      {pos && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setPos(null)} />
          <div
            role="menu"
            className="fixed z-50 min-w-44 overflow-hidden rounded-xl border border-border bg-card p-1 text-left shadow-lg"
            style={{ top: pos.top, right: pos.right }}
          >
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold hover:bg-muted"
                  onClick={() => {
                    setPos(null);
                    item.onClick();
                  }}
                >
                  {Icon && <Icon className="size-4" />}
                  {item.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
