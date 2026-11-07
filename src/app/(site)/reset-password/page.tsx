"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/shared/field";
import { Reveal } from "@/components/shared/reveal";
import { OtpInput, useResendCooldown } from "@/components/shared/otp-input";
import { PasswordInput } from "@/components/shared/password-input";
import { AuthShell } from "@/components/site/auth-shell";
import { errMsg } from "@/lib/api-error";
import { routes } from "@/lib/routes";
import { resetPasswordSchema, type ResetPasswordForm } from "@/modules/zod";
import { useForgotPassword, useResetPassword } from "@/services/account";
import { useAuthStore } from "@/stores/auth-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { AuthFormSkeleton } from "@/components/shared/skeletons";

const safeNext = (n: string | null) => (n && n.startsWith("/") && !n.startsWith("//") ? n : null);
const HEADING = "Choose a new password.";
const TEXT = "Enter the code we emailed you, then pick a new password.";

function ResetPasswordContent() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const email = (params.get("email") ?? "").trim();
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const reset = useResetPassword();
  const resend = useForgotPassword();
  const cooldown = useResendCooldown(60);
  const [error, setError] = useState("");
  const { control, register, handleSubmit, setValue, formState: { errors } } = useForm<ResetPasswordForm>({ resolver: zodResolver(resetPasswordSchema), defaultValues: { otp: "", password: "", confirmPassword: "" } });
  useEffect(() => { if (hydrated && user) router.replace(next ?? (user.role === "ADMIN" ? routes.admin.orders : routes.home)); }, [hydrated, user, next, router]);
  const loginHref = next ? `${routes.login}?next=${encodeURIComponent(next)}` : routes.login;
  const onSubmit = handleSubmit(async (v) => {
    setError("");
    try {
      await reset.mutateAsync({ email, otp: v.otp, password: v.password });
      toast.success("Password updated. Please log in with your new password.");
      router.replace(loginHref);
    } catch (e) { setError(errMsg(e)); }
  });
  const onResend = async () => {
    setError("");
    try {
      const r = await resend.mutateAsync(email);
      setValue("otp", "");
      cooldown.start(r.resendAfterSeconds ?? 60);
      toast.success(r.message);
    } catch (e) { setError(errMsg(e)); }
  };
  return (
    <Reveal variant="scale" delay={40}><AuthShell heading={HEADING} text={TEXT}>
      {!email ? (
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">Reset password</h1>
          <p className="rounded-lg bg-info px-4 py-2 text-sm text-info-foreground">Start by telling us which email to send the code to.</p>
          <Button asChild size="lg" className="w-full"><Link href={routes.forgotPassword}>Get a code</Link></Button>
          <p className="text-center text-sm text-muted-foreground"><Link href={loginHref} className="font-bold text-primary">Back to log in</Link></p>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <h1 className="text-3xl font-bold">Reset password</h1>
          <p className="text-sm text-muted-foreground">If an account exists for <span className="font-semibold text-foreground">{email}</span>, we sent it a 6-digit code.</p>
          {error && <p role="alert" className="rounded-lg border-l-4 border-destructive bg-danger px-4 py-3 text-sm font-semibold text-danger-foreground">{error}</p>}
          <Controller name="otp" control={control} render={({ field }) => <OtpInput value={field.value} onChange={(v) => { field.onChange(v); if (error) setError(""); }} error={errors.otp?.message} invalid={!!error} autoFocus />} />
          <Field label="New password (8-72 characters)" error={errors.password?.message}><PasswordInput autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} /></Field>
          <Field label="Confirm new password" error={errors.confirmPassword?.message}><PasswordInput autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} /></Field>
          <Button type="submit" size="lg" className="w-full" disabled={reset.isPending}>{reset.isPending ? "Updating…" : "Update password"}</Button>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Didn&apos;t get the code?</span>
            <Button type="button" variant="ghost" size="sm" onClick={onResend} disabled={cooldown.left > 0 || resend.isPending}>
              {resend.isPending ? "Sending…" : cooldown.left > 0 ? `Resend code in ${cooldown.left}s` : "Resend code"}
            </Button>
          </div>
          <p className="text-center text-sm text-muted-foreground"><Link href={loginHref} className="font-bold text-primary">Back to log in</Link></p>
        </form>
      )}
    </AuthShell></Reveal>
  );
}
export default function ResetPasswordPage() { return <Suspense fallback={<AuthFormSkeleton heading={HEADING} text={TEXT} fields={3} />}><ResetPasswordContent /></Suspense>; }
