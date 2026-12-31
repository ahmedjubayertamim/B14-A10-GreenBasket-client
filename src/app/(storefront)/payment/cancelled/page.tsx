import { Suspense } from "react";

import { AuthGuard } from "@/features/auth";
import { PaymentResultView } from "@/features/payments/components/payment-result-view";

export const instant = false;

export default function PaymentCancelledPage() {
  return (
    <Suspense fallback={null}>
      <AuthGuard allowedRoles={["customer"]}>
        <PaymentResultView expectedKind="cancelled" />
      </AuthGuard>
    </Suspense>
  );
}
