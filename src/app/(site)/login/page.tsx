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
import { ApiError, errMsg } from "@/lib/api-error";
import { routes } from "@/lib/routes";
import { loginSchema, type LoginForm } from "@/modules/zod";
import { useLogin } from "@/services/account";
import { useAuthStore } from "@/stores/auth-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { AuthFormSkeleton } from "@/components/shared/skeletons";

const safeNext = (n: string | null) => (n && n.startsWith("/") && !n.startsWith("//") ? n : null);

function LoginContent() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const login = useLogin();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  useEffect(() => { if (hydrated && user) router.replace(next ?? (user.role === "ADMIN" ? routes.admin.orders : routes.home)); }, [hydrated, user, next, router]);
  const onSubmit = handleSubmit(async (v) => {
    setError("");
    try {
      const r = await login.mutateAsync(v);
      toast.success(`Welcome back, ${r.user.name.split(" ")[0]}!`);
    } catch (e) {
      if (e instanceof ApiError && e.code === "EMAIL_NOT_VERIFIED") {
        toast.info("Please verify your email to continue.");
        router.push(`${routes.verifyEmail}?email=${encodeURIComponent(v.email)}${next ? `&next=${encodeURIComponent(next)}` : ""}`);
        return;
      }
      setError(errMsg(e));
    }
  });
  return (
    <Reveal variant="scale" delay={40}><AuthShell heading="Welcome back to fresh." text="Log in to check out faster and follow your orders.">
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <h1 className="text-3xl font-bold">Log in</h1>
        {next && <p className="rounded-lg bg-info px-4 py-2 text-sm text-info-foreground">Please log in to continue.</p>}
        {error && <p role="alert" className="rounded-lg border-l-4 border-destructive bg-danger px-4 py-3 text-sm font-semibold text-danger-foreground">{error}</p>}
        <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register("email")} /></Field>
        <Field label="Password" error={errors.password?.message}><PasswordInput autoComplete="current-password" aria-invalid={!!errors.password} {...register("password")} /></Field>
        <p className="-mt-2 text-right text-sm"><Link href={next ? `${routes.forgotPassword}?next=${encodeURIComponent(next)}` : routes.forgotPassword} className="font-semibold text-primary">Forgot password?</Link></p>
        <Button type="submit" size="lg" className="w-full" disabled={login.isPending}>{login.isPending ? "Logging in…" : "Log in"}</Button>
        <p className="text-center text-sm text-muted-foreground">New here? <Link href={next ? `${routes.register}?next=${encodeURIComponent(next)}` : routes.register} className="font-bold text-primary">Create an account</Link></p>
        <div className="rounded-xl border border-border bg-muted p-4 text-xs text-muted-foreground"><p>Use your OnlineMart account credentials. Seed an admin via the backend <code className="text-foreground">npm run seed</code>.</p></div>
      </form>
    </AuthShell></Reveal>
  );
}
export default function LoginPage() { return <Suspense fallback={<AuthFormSkeleton heading="Welcome back to fresh." text="Log in to check out faster and follow your orders." fields={2} />}><LoginContent /></Suspense>; }
