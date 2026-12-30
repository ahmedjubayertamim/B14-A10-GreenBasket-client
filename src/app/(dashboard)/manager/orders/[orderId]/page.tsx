import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { ManagerOrderDetailView } from "@/features/manager/components/manager-order-detail-view";

export const instant = false;

export default function StoreManagerOrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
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
      {params.then(({ orderId }) => (
        <ManagerOrderDetailView key={orderId} orderId={orderId} />
      ))}
    </Suspense>
  );
}
