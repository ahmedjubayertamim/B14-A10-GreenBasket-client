import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { ManagerProductDetailView } from "@/features/manager/components/manager-product-detail-view";

export const instant = false;

export default function StoreManagerProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6" aria-busy="true">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-72 w-full rounded-lg" />
        </div>
      }
    >
      {params.then(({ id }) => (
        <ManagerProductDetailView key={id} storeProductId={id} />
      ))}
    </Suspense>
  );
}
