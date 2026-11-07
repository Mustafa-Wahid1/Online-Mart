import { AdminPageSkeleton } from "@/components/shared/skeletons";

/** Route-change fallback inside the admin layout: sidebar and top bar stay, only the content area loads. */
export default function Loading() {
  return <AdminPageSkeleton />;
}
