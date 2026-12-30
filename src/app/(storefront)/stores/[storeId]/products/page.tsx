import { Suspense } from "react";

import {
  StoreCatalogueContent,
  StoreCatalogueSkeleton,
} from "@/features/store-products/components/store-catalogue-view";

// Dynamic store-scoped route; the shared storefront header reads usePathname(),
// which cannot be included in a static shell here.
export const instant = false;

interface StoreProductsPageProps {
  params: Promise<{ storeId: string }>;
}

export default function StoreProductsPage({ params }: StoreProductsPageProps) {
  return (
    <Suspense fallback={<StoreCatalogueSkeleton />}>
      {params.then(({ storeId }) => (
        <StoreCatalogueContent storeId={storeId} />
      ))}
    </Suspense>
  );
}
