"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiSuccessResponse } from "@/types/api";
import type { PublicStore } from "@/types/domain";

export interface PublicStoresParams {
  search?: string;
  page?: number;
  limit?: number;
}

/**
 * Lists active public stores from GET /api/stores/public.
 */
export function usePublicStores(params: PublicStoresParams = {}) {
  const { search, page = 1, limit = 12 } = params;

  return useQuery({
    queryKey: queryKeys.stores.publicList({ search, page, limit }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<PublicStore[]>>(
        API_ENDPOINTS.stores.publicList,
        {
          query: {
            search: search || undefined,
            page,
            limit,
          },
        }
      ),
  });
}

/**
 * Fetches a single active public store from GET /api/stores/public/:id.
 */
export function usePublicStore(storeId: string) {
  return useQuery({
    queryKey: queryKeys.stores.publicDetail(storeId),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<PublicStore>>(
        API_ENDPOINTS.stores.publicById(storeId)
      ),
    enabled: Boolean(storeId),
    retry: false,
  });
}
