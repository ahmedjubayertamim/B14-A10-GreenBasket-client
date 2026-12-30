import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { AdminCustomerDetailView } from "@/features/admin/components/admin-customer-detail-view";

export const instant = false;

export default function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6" aria-busy="true">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      }
    >
      {params.then(({ id }) => (
        <AdminCustomerDetailView key={id} customerId={id} />
      ))}
    </Suspense>
  );
}
