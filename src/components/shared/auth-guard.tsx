"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/states";
import { useHydrated } from "@/hooks/use-hydrated";
import { routes } from "@/lib/routes";
import { useAuthStore } from "@/stores/auth-store";
import type { Role } from "@/types";

/**
 * Client-side route guard. The real backend must enforce the same rules (JWT + roles).
 * While the saved session is still being read (page reload) the page itself is shown right
 * away; protected queries wait for the session (see useAuthReady), so only the data areas
 * show their own skeletons instead of the whole page.
 */
export function AuthGuard({ role, children }: { role: Role; children: React.ReactNode }) {
  const hydrated = useHydrated();
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (hydrated && !user) router.replace(`${routes.login}?next=${encodeURIComponent(path)}`);
  }, [hydrated, user, router, path]);
  if (!hydrated) return <>{children}</>;
  if (!user) return null; // redirecting to login
  if (user.role !== role)
    return (
      <div className="mx-auto max-w-xl px-5 py-16">
        <EmptyState icon={ShieldAlert} title="You don’t have access to this page" description={role === "ADMIN" ? "This area is for the store admin." : "This area is for customers. Log in with a customer account."} action={<Button asChild><Link href={user.role === "ADMIN" ? routes.admin.orders : routes.home}>Go back</Link></Button>} />
      </div>
    );
  return <>{children}</>;
}
