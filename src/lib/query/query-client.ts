import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/client";

const shouldRetryQuery = (failureCount: number, error: unknown): boolean => {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false;
  }
  return failureCount < 1;
};

/**
 * Creates a QueryClient with GreenBasket defaults.
 * Keep a dedicated factory so SSR/client boundaries never share mutable cache.
 */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30 * 1000,
        gcTime: 5 * 60 * 1000,
        retry: shouldRetryQuery,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
