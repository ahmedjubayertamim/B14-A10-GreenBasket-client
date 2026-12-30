"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiSuccessResponse } from "@/types/api";
import type { CustomerCatalogueSort, PublicStoreProduct } from "@/types/domain";

export interface StoreCatalogueParams {
  search?: string;
  categoryId?: string;
  isFeatured?: boolean;
  minPrice?: string;
  maxPrice?: string;
  sort?: CustomerCatalogueSort;
  page?: number;
  limit?: number;
}

/**
 * Fetches the customer-safe product catalogue for an active store
 * from GET /api/stores/:storeId/products.
 */
export function useStoreProductCatalogue(
  storeId: string,
  params: StoreCatalogueParams = {},
  enabled = true
) {
  const {
    search,
    categoryId,
    isFeatured,
    minPrice,
    maxPrice,
    sort,
    page = 1,
    limit = 12,
  } = params;

  return useQuery({
    queryKey: queryKeys.stores.catalogue(storeId, {
      search,
      categoryId,
      isFeatured,
      minPrice,
      maxPrice,
      sort,
      page,
      limit,
    }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<PublicStoreProduct[]>>(
        API_ENDPOINTS.stores.publicProducts(storeId),
        {
          query: {
            search: search || undefined,
            categoryId: categoryId || undefined,
            isFeatured:
              isFeatured === undefined ? undefined : String(isFeatured),
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            sort,
            page,
            limit,
          },
        }
      ),
    enabled: Boolean(storeId) && enabled,
  });
}

/**
 * Fetches a single customer-safe store product
 * from GET /api/stores/:storeId/products/:productId.
 */
export function useStoreProductDetail(
  storeId: string,
  productId: string,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.stores.catalogueDetail(storeId, productId),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<PublicStoreProduct>>(
        API_ENDPOINTS.stores.publicProductById(storeId, productId)
      ),
    enabled: Boolean(storeId) && Boolean(productId) && enabled,
  });
}
