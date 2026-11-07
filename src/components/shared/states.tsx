"use client";
import { AlertTriangle, PackageOpen } from "lucide-react";
import type { UseQueryResult } from "@tanstack/react-query";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { errMsg } from "@/lib/api-error";

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert" className="grid place-items-center gap-3 rounded-2xl border border-dashed border-destructive/40 bg-danger/40 px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-danger text-danger-foreground"><AlertTriangle className="size-6" /></span>
      <div>
        <p className="font-bold">Something went wrong</p>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">{errMsg(error)}</p>
      </div>
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function EmptyState({ icon: Icon = PackageOpen, title, description, action }: { icon?: LucideIcon; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-border px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-soft text-primary"><Icon className="size-6" /></span>
      <div>
        <p className="font-bold">{title}</p>
        {description && <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export const ProductGridSkeleton = ({ n = 8 }: { n?: number }) => (
  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4" aria-busy="true" aria-label="Loading products">
    {Array.from({ length: n }, (_, i) => (
      <div key={i} className="space-y-3 rounded-2xl border border-border p-4">
        <Skeleton className="h-28 w-full" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /><Skeleton className="h-9 w-full" />
      </div>
    ))}
  </div>
);
export const TableSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div className="space-y-3 rounded-2xl border border-border p-5" aria-busy="true" aria-label="Loading">
    {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-10 w-full" />)}
  </div>
);
export const PageSkeleton = () => (
  <div className="mx-auto max-w-6xl space-y-4 px-5 py-10" aria-busy="true" aria-label="Loading page">
    <Skeleton className="h-8 w-56" /><Skeleton className="h-4 w-80" /><Skeleton className="h-64 w-full" />
  </div>
);

/** One place for the loading, error and empty states of every data page. */
export function QueryBoundary<T>({ q, skeleton, empty, isEmpty, children }: { q: UseQueryResult<T>; skeleton: React.ReactNode; empty?: React.ReactNode; isEmpty?: (d: T) => boolean; children: (d: T) => React.ReactNode }) {
  if (q.isPending) return <>{skeleton}</>;
  if (q.isError) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;
  const data = q.data as T;
  if (isEmpty?.(data)) return <>{empty}</>;
  return <>{children(data)}</>;
}
