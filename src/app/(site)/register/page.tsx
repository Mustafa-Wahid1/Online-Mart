"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/shared/field";
import { Reveal } from "@/components/shared/reveal";
import { PasswordInput } from "@/components/shared/password-input";
import { AuthShell } from "@/components/site/auth-shell";
import { errMsg } from "@/lib/api-error";
import { routes } from "@/lib/routes";
import { registerSchema, type RegisterForm } from "@/modules/zod";
import { useRegister } from "@/services/account";
import { useAuthStore } from "@/stores/auth-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { AuthFormSkeleton } from "@/components/shared/skeletons";

const strength = (v: string) => (!v ? 0 : v.length < 8 ? 1 : v.length >= 12 && /[A-Z]/.test(v) && /\d/.test(v) ? 3 : 2);

function RegisterContent() {
  const router = useRouter();
  const nx = useSearchParams().get("next");
  const next = nx && nx.startsWith("/") && !nx.startsWith("//") ? nx : null;
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const reg = useRegister();
  const [error, setError] = useState("");
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema), defaultValues: { name: "", email: "", phone: "", password: "", confirm: "" } });
  useEffect(() => { if (hydrated && user) router.replace(next ?? routes.home); }, [hydrated, user, next, router]);
  const s = strength(watch("password"));
  const onSubmit = handleSubmit(async (v) => {
    setError("");
    try {
      // The role is never sent: the backend always creates a CUSTOMER.
      const r = await reg.mutateAsync({ name: v.name, email: v.email, phone: v.phone, password: v.password });
      toast.success("Account created. Check your email for a verification code.");
      router.push(`${routes.verifyEmail}?email=${encodeURIComponent(r.user.email || v.email)}${next ? `&next=${encodeURIComponent(next)}` : ""}`);
    } catch (e) { setError(errMsg(e)); }
  });
  return (
    <Reveal variant="scale" delay={40}><AuthShell heading="Join OnlineMart today." text="Create your account to order fresh organic groceries.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <h1 className="text-3xl font-bold">Create account</h1>
        {error && <p role="alert" className="rounded-lg border-l-4 border-destructive bg-danger px-4 py-3 text-sm font-semibold text-danger-foreground">{error}</p>}
        <Field label="Full name" error={errors.name?.message}><Input autoComplete="name" aria-invalid={!!errors.name} {...register("name")} /></Field>
        <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} /></Field>
        <Field label="Phone (optional)" error={errors.phone?.message}><Input type="tel" autoComplete="tel" placeholder="+44 7700 900123" aria-invalid={!!errors.phone} {...register("phone")} /></Field>
        <div className="space-y-2">
          <Field label="Password (8-72 characters)" error={errors.password?.message}><PasswordInput autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} /></Field>
          <div className="h-1.5 overflow-hidden rounded-full bg-border" aria-hidden><div className="h-full transition-all" style={{ width: `${[0, 33, 66, 100][s]}%`, background: ["transparent", "#b42318", "#d97706", "#2b7a33"][s] }} /></div>
          <p className="text-xs text-muted-foreground">{["", "Too short (minimum 8 characters)", "Fair", "Strong"][s]}</p>
        </div>
        <Field label="Confirm password" error={errors.confirm?.message}><PasswordInput autoComplete="new-password" aria-invalid={!!errors.confirm} {...register("confirm")} /></Field>
        <Button type="submit" size="lg" className="w-full" disabled={reg.isPending}>{reg.isPending ? "Creating account…" : "Create account"}</Button>
        <p className="text-center text-sm text-muted-foreground">Already have an account? <Link href={routes.login} className="font-bold text-primary">Log in</Link></p>
      </form>
    </AuthShell></Reveal>
  );
}
export default function RegisterPage() { return <Suspense fallback={<AuthFormSkeleton heading="Join OnlineMart today." text="Create your account to order fresh organic groceries." fields={5} />}><RegisterContent /></Suspense>; }
