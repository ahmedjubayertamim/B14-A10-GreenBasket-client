import { Suspense } from "react";

import { AuthGuard } from "@/features/auth";
import { PaymentResultView } from "@/features/payments/components/payment-result-view";

export const instant = false;

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={null}>
      <AuthGuard allowedRoles={["customer"]}>
        <PaymentResultView expectedKind="success" />
      </AuthGuard>
    </Suspense>
  );
}
