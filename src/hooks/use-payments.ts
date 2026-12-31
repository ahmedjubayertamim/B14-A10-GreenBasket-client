"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiSuccessResponse } from "@/types/api";
import type { InitializePaymentResult, PaymentView } from "@/types/domain";

/**
 * Fetches verified payment records for an order from
 * GET /api/payments/orders/:orderId.
 */
export function useOrderPayments(orderId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.payments.byOrderId(orderId),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<PaymentView[]>>(
        API_ENDPOINTS.payments.byOrderId(orderId)
      ),
    enabled: Boolean(orderId) && enabled,
  });
}

/**
 * Initializes an SSLCommerz payment session for an existing order via
 * POST /api/payments/sslcommerz/init.
 *
 * Security: sends ONLY `{ orderId }`. Never submits payment amounts or
 * currency from the frontend.
 */
export function useInitSslCommerzPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId }: { orderId: string }) =>
      apiClient.post<ApiSuccessResponse<InitializePaymentResult>>(
        API_ENDPOINTS.payments.initSslCommerz,
        { orderId }
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.payments.byOrderId(variables.orderId),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.orders.myDetail(variables.orderId),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}
