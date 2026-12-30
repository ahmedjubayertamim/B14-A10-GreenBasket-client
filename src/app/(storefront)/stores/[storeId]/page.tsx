import { Suspense } from "react";

import {
  StoreDetailsSkeleton,
  StoreDetailsView,
} from "@/features/stores/components/store-details-view";

// Store details is a request-time dynamic route; the shared storefront header
// reads usePathname(), which cannot be included in a static shell here.
export const instant = false;

interface StoreDetailsPageProps {
  params: Promise<{ storeId: string }>;
}

export default function StoreDetailsPage({ params }: StoreDetailsPageProps) {
  return (
    <Suspense fallback={<StoreDetailsSkeleton />}>
      {params.then(({ storeId }) => (
        <StoreDetailsView storeId={storeId} />
      ))}
    </Suspense>
  );
}
