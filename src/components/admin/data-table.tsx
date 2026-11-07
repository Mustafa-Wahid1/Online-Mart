import { cn } from "@/lib/utils";

/** Plain accessible table wrapper used by every admin list. */
export function DataTable({
  head = [],
  children,
  className,
}: {
  head?: string[];
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "admin-card overflow-x-auto rounded-2xl border border-border bg-card shadow-sm",
        className,
      )}
    >
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wider text-muted-foreground">
            {head.map((h, i) => (
              <th key={`${h}-${i}`} scope="col" className="px-4 py-3.5 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_td]:px-4 [&_td]:py-3.5 [&_tr]:border-t [&_tr]:border-border [&_tr:first-child]:border-0 [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-muted/50">
          {children}
        </tbody>
      </table>
    </div>
  );
}
