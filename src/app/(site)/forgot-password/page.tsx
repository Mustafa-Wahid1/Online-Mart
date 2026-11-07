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
import { AuthShell } from "@/components/site/auth-shell";
import { errMsg } from "@/lib/api-error";
import { routes } from "@/lib/routes";
import { forgotPasswordSchema, type ForgotPasswordForm } from "@/modules/zod";
import { useForgotPassword } from "@/services/account";
import { useAuthStore } from "@/stores/auth-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { AuthFormSkeleton } from "@/components/shared/skeletons";

const safeNext = (n: string | null) => (n && n.startsWith("/") && !n.startsWith("//") ? n : null);
const HEADING = "Forgot your password?";
const TEXT = "No worries. We'll email you a code to set a new one.";
const NEUTRAL = "If an account exists for that email, we sent a code";

function ForgotPasswordContent() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const forgot = useForgotPassword();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordForm>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });
  useEffect(() => { if (hydrated && user) router.replace(next ?? (user.role === "ADMIN" ? routes.admin.orders : routes.home)); }, [hydrated, user, next, router]);
  const onSubmit = handleSubmit(async (v) => {
    setError("");
    try {
      await forgot.mutateAsync(v.email);
      toast.success(NEUTRAL);
      router.push(`${routes.resetPassword}?email=${encodeURIComponent(v.email)}${next ? `&next=${encodeURIComponent(next)}` : ""}`);
    } catch (e) { setError(errMsg(e)); }
  });
  return (
    <Reveal variant="scale" delay={40}><AuthShell heading={HEADING} text={TEXT}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <h1 className="text-3xl font-bold">Reset password</h1>
        <p className="text-sm text-muted-foreground">Enter the email for your account and we&apos;ll send you a 6-digit code.</p>
        {error && <p role="alert" className="rounded-lg border-l-4 border-destructive bg-danger px-4 py-3 text-sm font-semibold text-danger-foreground">{error}</p>}
        <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register("email")} /></Field>
        <Button type="submit" size="lg" className="w-full" disabled={forgot.isPending}>{forgot.isPending ? "Sending…" : "Send code"}</Button>
        <p className="text-center text-sm text-muted-foreground">Remembered it? <Link href={next ? `${routes.login}?next=${encodeURIComponent(next)}` : routes.login} className="font-bold text-primary">Log in</Link></p>
      </form>
    </AuthShell></Reveal>
  );
}
export default function ForgotPasswordPage() { return <Suspense fallback={<AuthFormSkeleton heading={HEADING} text={TEXT} fields={1} />}><ForgotPasswordContent /></Suspense>; }
