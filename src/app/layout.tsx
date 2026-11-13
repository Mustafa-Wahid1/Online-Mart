import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import CustomCursor from "@/components/shared/custom-cursor";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-poppins" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  title: { default: "OnlineMart", template: "%s | OnlineMart" },
  description: "Fresh organic groceries, delivered to your door or ready for pickup.",
  metadataBase: new URL(siteUrl),
  openGraph: {
    siteName: "OnlineMart",
    type: "website",
    title: "OnlineMart",
    description: "Fresh organic groceries, delivered to your door or ready for pickup.",
  },
  twitter: {
    card: "summary_large_image",
    title: "OnlineMart",
    description: "Fresh organic groceries, delivered to your door or ready for pickup.",
  },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

const themeScript = `(function(){try{var t=localStorage.getItem("om:theme")||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light"}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={poppins.variable}>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="min-h-screen">
        <CustomCursor />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
