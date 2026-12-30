import { Suspense } from "react";

import { AuthGuard } from "@/features/auth";
import {
  OrderDetailSkeleton,
  OrderDetailView,
} from "@/features/orders/components/order-detail-view";

// Dynamic confirmation route; AuthGuard and the shared header read usePathname(),
// which cannot be included in a static shell here.
export const instant = false;

interface OrderDetailPageProps {
  params: Promise<{ orderId: string }>;
}

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      {params.then(({ orderId }) => (
        <AuthGuard allowedRoles={["customer"]}>
          <OrderDetailView key={orderId} orderId={orderId} />
        </AuthGuard>
      ))}
    </Suspense>
  );
}
