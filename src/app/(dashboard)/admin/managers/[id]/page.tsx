import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { AdminManagerDetailView } from "@/features/admin/components/admin-manager-detail-view";

export const instant = false;

export default function AdminManagerDetailPage({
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
        <AdminManagerDetailView key={id} managerId={id} />
      ))}
    </Suspense>
  );
}
