"use client";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/states";
import { useHydrated } from "@/hooks/use-hydrated";
import { routes } from "@/lib/routes";
import { useAuthStore } from "@/stores/auth-store";

/**
 * Public customer pages (contact, track order) jo admin ke liye nahi hain.
 * Admin login ho to page ki jagah "You don't have access" message dikhta hai.
 * Guests aur customers ke liye kuch nahi badalta.
 */
export function BlockAdmin({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const role = useAuthStore((s) => s.user?.role);
  if (hydrated && role === "ADMIN")
    return (
      <div className="mx-auto max-w-xl px-5 py-16">
        <EmptyState
          icon={ShieldAlert}
          title="You don’t have access to this page"
          description="This area is for customers. Log in with a customer account."
          action={
            <Button asChild>
              <Link href={routes.admin.orders}>Go back</Link>
            </Button>
          }
        />
      </div>
    );
  return <>{children}</>;
}
