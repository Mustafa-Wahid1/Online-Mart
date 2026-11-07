import { AuthGuard } from "@/components/shared/auth-guard";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard role="CUSTOMER">{children}</AuthGuard>;
}
