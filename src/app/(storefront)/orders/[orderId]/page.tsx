import { Suspense } from "react";

import { AuthGuard } from "@/features/auth";
import {
  OrderDetailSkeleton,
  OrderDetailView,
} from "@/features/orders/components/order-detail-view";

// Matches backend SSLCommerz redirect URL: ${CLIENT_URL}/orders/${orderId}?payment=...
export const instant = false;

interface RedirectOrderDetailPageProps {
  params: Promise<{ orderId: string }>;
}

export default function RedirectOrderDetailPage({
  params,
}: RedirectOrderDetailPageProps) {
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
