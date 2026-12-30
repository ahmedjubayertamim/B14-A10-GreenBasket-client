"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiSuccessResponse } from "@/types/api";
import type { StoreManagerProfile } from "@/types/domain";

/**
 * Fetches the authenticated store manager's profile and store assignment
 * from GET /api/store-managers/me.
 */
export function useStoreManagerProfile(enabled = true) {
  return useQuery({
    queryKey: queryKeys.storeManager.me,
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<StoreManagerProfile>>(
        API_ENDPOINTS.storeManagers.me
      ),
    enabled,
  });
}
