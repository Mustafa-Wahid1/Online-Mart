"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin, Package, Plus, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Reveal } from "@/components/shared/reveal";
import { Field } from "@/components/shared/field";
import { PageHero } from "@/components/shared/page-hero";
import { EmptyState, QueryBoundary } from "@/components/shared/states";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { addressSchema, profileSchema, type AddressForm, type ProfileForm } from "@/modules/zod";
import { useAddresses, useDeleteAddress, useSaveAddress, useSetDefaultAddress, useUpdateProfile } from "@/services/account";
import { useAuthStore } from "@/stores/auth-store";
import type { Address } from "@/types";
import { Card } from "@/components/ui/card";
import { AddressCardsSkeleton, ProfileSkeleton } from "@/components/shared/skeletons";

function DetailsTab() {
  const user = useAuthStore((s) => s.user)!;
  const update = useUpdateProfile();
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<ProfileForm>({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name, phone: user.phone } });
  const onSubmit = handleSubmit(async (v) => { await update.mutateAsync(v); reset(v); toast.success("Profile updated"); });
  return (
    <Card as="form" onSubmit={onSubmit} noValidate className="space-y-4 p-6">
      <h2 className="text-lg font-bold">Personal details</h2>
      <Field label="Full name" error={errors.name?.message}><Input autoComplete="name" aria-invalid={!!errors.name} {...register("name")} /></Field>
      <Field label="Email" hint="Your email can’t be changed."><Input value={user.email} disabled readOnly /></Field>
      <Field label="Phone (optional)" error={errors.phone?.message}><Input type="tel" autoComplete="tel" placeholder="+44 7700 900123" aria-invalid={!!errors.phone} {...register("phone")} /></Field>
      <Button type="submit" disabled={!isDirty || update.isPending}>{update.isPending ? "Saving…" : "Save changes"}</Button>
    </Card>
  );
}

function AddressDialog({ address, count, open, onOpenChange }: { address: Address | null; count: number; open: boolean; onOpenChange: (o: boolean) => void }) {
  const save = useSaveAddress();
  const empty = {
    label: "Home",
    phone: "",
    houseNo: "",
    line: "",
    line2: "",
    landmark: "",
    city: "",
    county: "",
    postcode: "",
    isDefault: false,
  };
  const { register, handleSubmit, reset, formState: { errors } } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: empty,
  });
  useEffect(() => {
    if (!open) return;
    if (address) {
      reset({
        label: address.label || "Home",
        phone: address.phone || "",
        houseNo: address.houseNo || "",
        line: address.line,
        line2: address.line2 || "",
        landmark: address.landmark || "",
        city: address.city,
        county: address.county || "",
        postcode: address.postcode,
        isDefault: address.isDefault,
      });
    } else {
      reset({ ...empty, isDefault: count === 0 });
    }
  }, [open, address, count, reset]);
  const locked = address ? address.isDefault : count === 0;
  const onSubmit = handleSubmit(async (v) => {
    try {
      await save.mutateAsync({
        label: v.label || "Home",
        phone: v.phone || "",
        houseNo: v.houseNo || "",
        line: v.line,
        line2: v.line2 || "",
        landmark: v.landmark || "",
        city: v.city,
        county: v.county || "",
        postcode: v.postcode,
        id: address?.id,
        isDefault: Boolean(v.isDefault || locked),
      });
      toast.success("Address saved");
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save address");
    }
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogTitle>{address ? "Edit address" : "Add new address"}</DialogTitle>
        <p className="text-sm text-muted-foreground">Full details help the rider find you quickly.</p>
        <form onSubmit={onSubmit} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Label" error={errors.label?.message}>
            <Input placeholder="Home / Work / Other" aria-invalid={!!errors.label} {...register("label")} />
          </Field>
          <Field label="Phone for delivery (optional)" error={errors.phone?.message}>
            <Input type="tel" autoComplete="tel" placeholder="03xx xxxxxxx" aria-invalid={!!errors.phone} {...register("phone")} />
          </Field>
          <Field label="House / Plot / Flat no. (optional)" error={errors.houseNo?.message}>
            <Input placeholder="e.g. 12-B, Flat 3" autoFocus aria-invalid={!!errors.houseNo} {...register("houseNo")} />
          </Field>
          <Field label="Street / Mohalla / Area" error={errors.line?.message}>
            <Input placeholder="Street name or area" aria-invalid={!!errors.line} {...register("line")} />
          </Field>
          <Field label="Sector / Block (optional)" className="sm:col-span-2" error={errors.line2?.message}>
            <Input placeholder="Sector, block, society" aria-invalid={!!errors.line2} {...register("line2")} />
          </Field>
          <Field label="Landmark (optional)" className="sm:col-span-2" error={errors.landmark?.message}>
            <Input placeholder="Near mosque, park, school…" aria-invalid={!!errors.landmark} {...register("landmark")} />
          </Field>
          <Field label="City" error={errors.city?.message}>
            <Input aria-invalid={!!errors.city} {...register("city")} />
          </Field>
          <Field label="Postcode / Area code" error={errors.postcode?.message}>
            <Input aria-invalid={!!errors.postcode} {...register("postcode")} />
          </Field>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input type="checkbox" className="size-4 accent-primary" disabled={locked} {...register("isDefault")} />
            Set as default address
          </label>
          <div className="flex justify-end gap-3 sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save address"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddressesTab() {
  const q = useAddresses();
  const setDefault = useSetDefaultAddress();
  const del = useDeleteAddress();
  const [edit, setEdit] = useState<Address | null | "new">(null);
  const [remove, setRemove] = useState<Address | null>(null);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Address book</h2><Button size="sm" onClick={() => setEdit("new")}><Plus className="size-4" />Add address</Button></div>
      <QueryBoundary q={q} skeleton={<AddressCardsSkeleton />} isEmpty={(d) => d.length === 0} empty={<EmptyState icon={MapPin} title="No saved addresses yet" description="Add an address to check out faster." action={<Button onClick={() => setEdit("new")}>Add address</Button>} />}>
        {(list) => (
          <>
            <ul className="grid gap-4 sm:grid-cols-2">
              {list.map((a) => (
                <li key={a.id} className={cn("animate-fade-up space-y-1 rounded-2xl border-2 bg-card p-5", a.isDefault ? "border-primary bg-soft/40" : "border-border")}>
                  <div className="flex items-center justify-between gap-2">
                    <b>{a.label || "Address"}{a.houseNo ? ` · ${a.houseNo}` : ""}</b>
                    {a.isDefault && <Badge tone="success">Default</Badge>}
                  </div>
                  <p className="text-sm font-medium">{a.line}{a.line2 ? `, ${a.line2}` : ""}</p>
                  {a.landmark ? <p className="text-sm text-muted-foreground">Near {a.landmark}</p> : null}
                  <p className="text-sm text-muted-foreground">{[a.city, a.postcode].filter(Boolean).join(", ")}</p>
                  {a.phone ? <p className="text-sm font-medium text-foreground">📞 {a.phone}</p> : null}
                  <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold">
                    <button className="text-primary underline" onClick={() => setEdit(a)}>Edit</button>
                    {!a.isDefault && <button className="text-primary underline" onClick={() => setDefault.mutate(a.id, { onSuccess: () => toast.success("Default address updated") })}>Set as default</button>}
                    <button className="text-destructive underline" onClick={() => setRemove(a)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
            <AddressDialog address={edit === "new" ? null : edit} count={list.length} open={edit !== null} onOpenChange={(o) => !o && setEdit(null)} />
          </>
        )}
      </QueryBoundary>
      <ConfirmDialog open={!!remove} onOpenChange={(o) => !o && setRemove(null)} title="Delete this address?" description={remove ? `${remove.houseNo ? remove.houseNo + ", " : ""}${remove.line}, ${remove.city}. If it is your default, the next address becomes the default.` : ""} confirmLabel="Yes, delete" loading={del.isPending} onConfirm={async () => { if (remove) await del.mutateAsync(remove.id); setRemove(null); toast.success("Address deleted"); }} />
    </div>
  );
}

function ProfileContent() {
  const tab = useSearchParams().get("tab") === "addresses" ? "addresses" : "details";
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const nav = "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-muted";
  if (!user) return <ProfileSkeleton />;
  return (
    <>
      <PageHero title="My Account" crumbs={[{ label: "My Account" }]} />
      <div className="mx-auto grid max-w-6xl items-start gap-5 px-4 pt-6 sm:gap-7 sm:px-5 sm:pt-8 lg:grid-cols-[260px_1fr]">
        <Reveal variant="left" delay={40}>
        <Card as="aside" className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">{user.name.trim()[0]?.toUpperCase()}</span>
          <p className="mt-2 font-bold">{user.name}</p><p className="mb-3 break-all text-xs text-muted-foreground">{user.email}</p>
          <nav className="flex flex-col gap-1 text-left" aria-label="Account">
            <Link href={routes.profile} className={cn(nav, tab === "details" && "bg-soft text-primary")}><UserRound className="size-4" />Profile details</Link>
            <Link href={routes.addresses} className={cn(nav, tab === "addresses" && "bg-soft text-primary")}><MapPin className="size-4" />Address book</Link>
            <button className={nav} onClick={() => router.push(routes.orders)}><Package className="size-4" />My orders</button>
          </nav>
        </Card>
        </Reveal>
        <Reveal variant="right" delay={80}>
        <div>{tab === "details" ? <DetailsTab key={user.id} /> : <AddressesTab />}</div>
        </Reveal>
      </div>
    </>
  );
}
export default function ProfilePage() { return <Suspense fallback={<ProfileSkeleton />}><ProfileContent /></Suspense>; }
