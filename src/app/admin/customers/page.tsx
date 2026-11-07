"use client";
import { useEffect, useState } from "react";
import { MapPin, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { AdminTitle } from "@/components/admin/admin-shell";
import { DataTable } from "@/components/admin/data-table";
import { Pagination } from "@/components/shared/pagination";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { cn, fmtDate, money } from "@/lib/utils";
import { useCustomerAddresses, useCustomers, useSetCustomerActive } from "@/services/account";
import type { User } from "@/types";
import { AdminCustomersSkeleton, AddressCardsSkeleton } from "@/components/shared/skeletons";

export default function AdminCustomersPage() {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const [addressUser, setAddressUser] = useState<User | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setTerm(q);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  const list = useCustomers({ q: term, page });
  const toggle = useSetCustomerActive();

  return (
    <>
      <AdminTitle title="Customers" subtitle="Deactivated customers can no longer log in. View saved delivery addresses per customer." />
      <div className="relative mb-4 w-full sm:w-80">
        <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search name, email or phone"
          aria-label="Search customers"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <QueryBoundary
        q={list}
        skeleton={<AdminCustomersSkeleton />}
        isEmpty={(d) => d.data.length === 0}
        empty={<EmptyState icon={Users} title="No customers found" description="Try a different search." />}
      >
        {(d) => (
          <div className={cn(list.isPlaceholderData && "opacity-60")}>
            <DataTable head={["Customer", "Phone", "Orders", "Spent", "Joined", "Status", "Addresses", "Active"]}>
              {d.data.map((u) => (
                <tr key={u.id}>
                  <td>
                    <b>{u.name}</b>
                    <br />
                    <span className="text-xs text-muted-foreground">{u.email}</span>
                  </td>
                  <td>{u.phone || "-"}</td>
                  <td>{u.totalOrders}</td>
                  <td className="font-semibold">{money(u.totalSpent)}</td>
                  <td className="text-muted-foreground">{fmtDate(u.createdAt)}</td>
                  <td>
                    <Badge tone={u.active ? "success" : "danger"}>
                      {u.active ? "Active" : "Deactivated"}
                    </Badge>
                  </td>
                  <td>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      onClick={() => setAddressUser(u)}
                    >
                      <MapPin className="size-3.5" />
                      View
                    </Button>
                  </td>
                  <td>
                    <Switch
                      checked={u.active}
                      disabled={toggle.isPending}
                      aria-label={`${u.active ? "Deactivate" : "Activate"} ${u.name}`}
                      onCheckedChange={(v) =>
                        toggle.mutate(
                          { id: u.id, active: v },
                          {
                            onSuccess: () =>
                              toast.success(`${u.name} ${v ? "activated" : "deactivated"}`),
                          },
                        )
                      }
                    />
                  </td>
                </tr>
              ))}
            </DataTable>
            <Pagination page={d.meta.page} totalPages={d.meta.totalPages} onChange={setPage} />
          </div>
        )}
      </QueryBoundary>

      <CustomerAddressesDialog user={addressUser} onClose={() => setAddressUser(null)} />
    </>
  );
}

function CustomerAddressesDialog({
  user,
  onClose,
}: {
  user: User | null;
  onClose: () => void;
}) {
  const q = useCustomerAddresses(user?.id ?? null);

  return (
    <Dialog open={!!user} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogTitle className="flex items-center gap-2">
          <MapPin className="size-5 text-primary" />
          Addresses — {user?.name}
        </DialogTitle>
        <p className="text-sm text-muted-foreground">{user?.email}</p>

        <div className="mt-4 max-h-[60vh] space-y-3 overflow-y-auto">
          {q.isPending && <AddressCardsSkeleton n={2} />}
          {q.isError && (
            <p className="rounded-xl border border-destructive/30 bg-danger/30 px-4 py-3 text-sm text-destructive">
              Could not load addresses. Please try again.
            </p>
          )}
          {q.isSuccess && q.data.length === 0 && (
            <EmptyState
              icon={MapPin}
              title="No saved addresses"
              description="This customer has not added any delivery addresses yet."
            />
          )}
          {q.isSuccess &&
            q.data.map((a) => (
              <div
                key={a.id}
                className={cn(
                  "rounded-2xl border-2 bg-card p-4",
                  a.isDefault ? "border-primary bg-soft/40" : "border-border",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5 text-sm">
                    {a.label && (
                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                        {a.label}
                      </p>
                    )}
                    {a.houseNo ? <p className="font-semibold">House / Plot: {a.houseNo}</p> : null}
                    <p className="font-semibold">{a.line}</p>
                    {a.line2 ? <p className="text-muted-foreground">{a.line2}</p> : null}
                    {a.landmark ? <p className="text-muted-foreground">Landmark: {a.landmark}</p> : null}
                    <p className="text-muted-foreground">
                      {[a.city, a.postcode].filter(Boolean).join(", ")}
                      {a.country ? ` · ${a.country}` : ""}
                    </p>
                    {a.phone ? (
                      <p className="pt-1 font-semibold text-foreground">
                        📞{" "}
                        <a className="underline" href={`tel:${a.phone}`}>
                          {a.phone}
                        </a>
                      </p>
                    ) : (
                      <p className="pt-1 text-xs text-muted-foreground">No delivery phone on this address</p>
                    )}
                    {a.formattedAddress ? (
                      <p className="mt-1 text-xs text-muted-foreground">{a.formattedAddress}</p>
                    ) : null}
                    {a.lat != null && a.lng != null ? (
                      <p className="mt-1 text-xs">
                        <a
                          className="font-medium text-primary underline"
                          href={`https://www.google.com/maps?q=${a.lat},${a.lng}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open map pin ({a.lat.toFixed(5)}, {a.lng.toFixed(5)})
                        </a>
                      </p>
                    ) : null}
                  </div>
                  {a.isDefault && <Badge tone="success">Default</Badge>}
                </div>
              </div>
            ))}
        </div>

        <div className="mt-4 flex justify-end">
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
