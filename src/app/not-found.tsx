"use client";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/states";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-20">
      <EmptyState icon={SearchX} title="Page not found" description="The page you are looking for does not exist or has moved." action={<Button asChild><Link href="/">Back to home</Link></Button>} />
    </div>
  );
}
