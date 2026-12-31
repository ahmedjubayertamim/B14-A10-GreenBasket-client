"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiSuccessResponse } from "@/types/api";
import type { ProductUnit, PublicGlobalProduct } from "@/types/domain";

export interface PublicProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  unit?: ProductUnit;
}

export function usePublicProducts(params: PublicProductsParams = {}) {
  return useQuery({
    queryKey: queryKeys.products.publicList(
      params as Record<string, unknown>
    ),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<PublicGlobalProduct[]>>(
        API_ENDPOINTS.products.publicList,
        {
          query: {
            page: params.page ?? 1,
            limit: params.limit ?? 50,
            search: params.search?.trim() || undefined,
            categoryId: params.categoryId || undefined,
            unit: params.unit || undefined,
          },
        }
      ),
    placeholderData: keepPreviousData,
  });
}
