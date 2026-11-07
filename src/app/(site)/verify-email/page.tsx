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
import { OtpInput, useResendCooldown } from "@/components/shared/otp-input";
import { AuthShell } from "@/components/site/auth-shell";
import { errMsg } from "@/lib/api-error";
import { routes } from "@/lib/routes";
import { forgotPasswordSchema, otpSchema, type ForgotPasswordForm } from "@/modules/zod";
import { useResendVerification, useVerifyEmail } from "@/services/account";
import { useAuthStore } from "@/stores/auth-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { AuthFormSkeleton } from "@/components/shared/skeletons";

const safeNext = (n: string | null) => (n && n.startsWith("/") && !n.startsWith("//") ? n : null);
const HEADING = "Almost there.";
const TEXT = "Verify your email to start shopping fresh.";

/** Shown when the URL has no email: asks for it instead of crashing. */
function EmailPrompt({ next }: { next: string | null }) {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordForm>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });
  const onSubmit = handleSubmit((v) => router.replace(`${routes.verifyEmail}?email=${encodeURIComponent(v.email)}${next ? `&next=${encodeURIComponent(next)}` : ""}`));
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h1 className="text-3xl font-bold">Verify your email</h1>
      <p className="text-sm text-muted-foreground">Enter the email you signed up with and we&apos;ll take you to the code screen.</p>
      <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register("email")} /></Field>
      <Button type="submit" size="lg" className="w-full">Continue</Button>
      <p className="text-center text-sm text-muted-foreground">Already verified? <Link href={routes.login} className="font-bold text-primary">Log in</Link></p>
    </form>
  );
}

function VerifyEmailContent() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const email = (params.get("email") ?? "").trim();
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const verify = useVerifyEmail();
  const resend = useResendVerification();
  const cooldown = useResendCooldown(60);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { if (hydrated && user) router.replace(next ?? (user.role === "ADMIN" ? routes.admin.orders : routes.home)); }, [hydrated, user, next, router]);
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const parsed = otpSchema.safeParse({ otp });
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    try {
      const r = await verify.mutateAsync({ email, otp });
      toast.success(`Email verified. Welcome, ${r.user.name.split(" ")[0]}!`);
    } catch (err) { setError(errMsg(err)); }
  };
  const onResend = async () => {
    setError("");
    try {
      const r = await resend.mutateAsync(email);
      setOtp("");
      cooldown.start(r.resendAfterSeconds ?? 60);
      toast.success(r.message);
    } catch (err) { setError(errMsg(err)); }
  };
  return (
    <Reveal variant="scale" delay={40}><AuthShell heading={HEADING} text={TEXT}>
      {!email ? <EmailPrompt next={next} /> : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <h1 className="text-3xl font-bold">Verify your email</h1>
          <p className="text-sm text-muted-foreground">We sent a 6-digit code to <span className="font-semibold text-foreground">{email}</span>. Enter it below to finish creating your account.</p>
          {error && <p role="alert" className="rounded-lg border-l-4 border-destructive bg-danger px-4 py-3 text-sm font-semibold text-danger-foreground">{error}</p>}
          <OtpInput value={otp} onChange={(v) => { setOtp(v); if (error) setError(""); }} invalid={!!error} autoFocus />
          <Button type="submit" size="lg" className="w-full" disabled={verify.isPending || otp.length !== 6}>{verify.isPending ? "Verifying…" : "Verify"}</Button>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Didn&apos;t get the code?</span>
            <Button type="button" variant="ghost" size="sm" onClick={onResend} disabled={cooldown.left > 0 || resend.isPending}>
              {resend.isPending ? "Sending…" : cooldown.left > 0 ? `Resend code in ${cooldown.left}s` : "Resend code"}
            </Button>
          </div>
          <p className="text-center text-sm text-muted-foreground"><Link href={next ? `${routes.login}?next=${encodeURIComponent(next)}` : routes.login} className="font-bold text-primary">Back to log in</Link></p>
        </form>
      )}
    </AuthShell></Reveal>
  );
}
export default function VerifyEmailPage() { return <Suspense fallback={<AuthFormSkeleton heading={HEADING} text={TEXT} fields={1} />}><VerifyEmailContent /></Suspense>; }
