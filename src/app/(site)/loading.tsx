import { PageSkeleton } from "@/components/shared/states";

/** Route-change fallback inside the site layout: header and footer stay, only the content area loads. */
export default function Loading() {
  return <PageSkeleton />;
}
