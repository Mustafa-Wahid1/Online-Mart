import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { NavigationProgress, PageTransition } from "@/components/shared/page-transition";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavigationProgress />
      <SiteHeader />
      <main>
        <PageTransition>{children}</PageTransition>
      </main>
      <SiteFooter />
    </>
  );
}
