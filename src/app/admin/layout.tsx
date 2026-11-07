import { AdminShell } from "@/components/admin/admin-shell";
import { AuthGuard } from "@/components/shared/auth-guard";
import { AnimatedMain } from "@/components/admin/animated-main";
import { AdminProgress } from "@/components/admin/admin-progress";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard role="ADMIN">
      <AdminProgress />
      <AdminShell>
        <AnimatedMain>{children}</AnimatedMain>
      </AdminShell>
    </AuthGuard>
  );
}
