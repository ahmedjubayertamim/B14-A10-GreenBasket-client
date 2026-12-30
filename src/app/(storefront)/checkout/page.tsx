import { AuthGuard } from "@/features/auth";
import { CheckoutView } from "@/features/checkout/components/checkout-view";

export default function CheckoutPage() {
  return (
    <AuthGuard allowedRoles={["customer"]}>
      <CheckoutView />
    </AuthGuard>
  );
}
