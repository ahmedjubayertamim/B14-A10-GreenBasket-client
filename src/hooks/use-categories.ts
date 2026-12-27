"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiSuccessResponse } from "@/types/api";
import type { Category } from "@/types/domain";

export interface PublicCategoriesParams {
  search?: string;
  page?: number;
  limit?: number;
}

export function usePublicCategories(params: PublicCategoriesParams = {}) {
  const { search, page = 1, limit = 12 } = params;

  return useQuery({
    queryKey: queryKeys.categories.publicList({ search, page, limit }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<Category[]>>(
        API_ENDPOINTS.categories.publicList,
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
