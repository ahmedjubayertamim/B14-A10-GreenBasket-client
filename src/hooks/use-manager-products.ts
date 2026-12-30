"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiSuccessResponse } from "@/types/api";
import type { ProductAvailability, StoreProductRecord } from "@/types/domain";

export interface ManagerStoreProductsQuery {
  storeId?: string;
  productId?: string;
  availability?: ProductAvailability;
  isFeatured?: boolean;
  minPrice?: string;
  maxPrice?: string;
  page?: number;
  limit?: number;
}

/**
 * Fetches store-product management records from GET /api/store-products.
 * Backend enforces ownership strictly to the manager's assigned storeId.
 */
export function useManagerStoreProducts(
  query: ManagerStoreProductsQuery = {},
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.storeProducts.list({ ...query }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<StoreProductRecord[]>>(
        API_ENDPOINTS.storeProducts.list,
        {
          query: {
            ...query,
            isFeatured:
              query.isFeatured === undefined
                ? undefined
                : String(query.isFeatured),
          },
        }
      ),
    enabled,
  });
}

/**
 * Fetches a single store-product management record from GET /api/store-products/:id.
 */
export function useManagerStoreProduct(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.storeProducts.detail(id),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<StoreProductRecord>>(
        API_ENDPOINTS.storeProducts.byId(id)
      ),
    enabled: Boolean(id) && enabled,
  });
}

/**
 * Updates store-specific pricing via PATCH /api/store-products/:id/pricing.
 */
export function useUpdateStoreProductPricing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      sellingPrice,
      costPrice,
    }: {
      id: string;
      sellingPrice?: string;
      costPrice?: string;
    }) =>
      apiClient.patch<ApiSuccessResponse<StoreProductRecord>>(
        API_ENDPOINTS.storeProducts.pricing(id),
        {
          ...(sellingPrice !== undefined && { sellingPrice }),
          ...(costPrice !== undefined && { costPrice }),
        }
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.storeProducts.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeProducts.detail(variables.id),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}

/**
 * Updates stock quantity and/or low stock threshold via PATCH /api/store-products/:id/inventory.
 */
export function useUpdateStoreProductInventory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      stockQuantity,
      lowStockThreshold,
    }: {
      id: string;
      stockQuantity?: string;
      lowStockThreshold?: string;
    }) =>
      apiClient.patch<ApiSuccessResponse<StoreProductRecord>>(
        API_ENDPOINTS.storeProducts.inventory(id),
        {
          ...(stockQuantity !== undefined && { stockQuantity }),
          ...(lowStockThreshold !== undefined && { lowStockThreshold }),
        }
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.storeProducts.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeProducts.detail(variables.id),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}

/**
 * Updates availability via PATCH /api/store-products/:id/availability.
 */
export function useUpdateStoreProductAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      availability,
    }: {
      id: string;
      availability: ProductAvailability;
    }) =>
      apiClient.patch<ApiSuccessResponse<StoreProductRecord>>(
        API_ENDPOINTS.storeProducts.availability(id),
        { availability }
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.storeProducts.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeProducts.detail(variables.id),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}

/**
 * Updates featured status via PATCH /api/store-products/:id/featured.
 */
export function useUpdateStoreProductFeatured() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isFeatured }: { id: string; isFeatured: boolean }) =>
      apiClient.patch<ApiSuccessResponse<StoreProductRecord>>(
        API_ENDPOINTS.storeProducts.featured(id),
        { isFeatured }
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.storeProducts.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeProducts.detail(variables.id),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}

/**
 * Removes a product assignment from the store via DELETE /api/store-products/:id.
 */
export function useRemoveStoreProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ success: true; message: string }>(
        API_ENDPOINTS.storeProducts.byId(id)
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.storeProducts.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}
