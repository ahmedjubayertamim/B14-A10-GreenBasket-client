import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { AdminStoreDetailView } from "@/features/admin/components/admin-store-detail-view";

export const instant = false;

export default function AdminStoreDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6" aria-busy="true">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-96 w-full rounded-lg" />
        </div>
      }
    >
      {params.then(({ id }) => (
        <AdminStoreDetailView key={id} storeId={id} />
      ))}
    </Suspense>
  );
}
