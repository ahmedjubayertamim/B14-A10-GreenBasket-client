import { Suspense } from "react";

import {
  StoreProductDetailSkeleton,
  StoreProductDetailView,
} from "@/features/store-products/components/store-product-detail-view";

// Dynamic store-scoped product route; the shared storefront header reads
// usePathname(), which cannot be included in a static shell here.
export const instant = false;

interface StoreProductDetailPageProps {
  params: Promise<{ storeId: string; productId: string }>;
}

export default function StoreProductDetailPage({
  params,
}: StoreProductDetailPageProps) {
  return (
    <Suspense fallback={<StoreProductDetailSkeleton />}>
      {params.then(({ storeId, productId }) => (
        <StoreProductDetailView
          key={`${storeId}:${productId}`}
          storeId={storeId}
          productId={productId}
        />
      ))}
    </Suspense>
  );
}
