"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiSuccessResponse } from "@/types/api";
import type { OrderStatus, OrderView } from "@/types/domain";

export interface CreateOrderInput {
  idempotencyKey: string;
  addressId?: string;
  notes?: string;
}

export interface CreateOrderResponse extends ApiSuccessResponse<OrderView> {
  replayed?: boolean;
}

export type CustomerOrdersQuery = {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  search?: string;
};

/**
 * Fetches the authenticated customer's paginated order history
 * from GET /api/orders/me.
 */
export function useCustomerOrders(
  query: CustomerOrdersQuery = {},
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.orders.myList({ ...query }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<OrderView[]>>(
        API_ENDPOINTS.orders.myList,
        { query: { ...query } }
      ),
    enabled,
  });
}

/**
 * Fetches a customer's order (including confirmation data)
 * from GET /api/orders/me/:id.
 */
export function useCustomerOrder(orderId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.orders.myDetail(orderId),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<OrderView>>(
        API_ENDPOINTS.orders.myById(orderId)
      ),
    enabled: Boolean(orderId) && enabled,
  });
}

/**
 * Creates an order via POST /api/orders with a required Idempotency-Key header.
 * Cart and order caches are invalidated only after confirmed order creation.
 */
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ idempotencyKey, addressId, notes }: CreateOrderInput) =>
      apiClient.post<CreateOrderResponse>(
        API_ENDPOINTS.orders.create,
        {
          ...(addressId !== undefined && { addressId }),
          ...(notes !== undefined && { notes }),
        },
        { idempotencyKey }
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}

/**
 * Cancels a pending customer order via PATCH /api/orders/me/:id/cancel.
 * The backend only permits cancellation while every store order is pending.
 */
export function useCancelCustomerOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason?: string }) =>
      apiClient.patch<ApiSuccessResponse<OrderView>>(
        API_ENDPOINTS.orders.myCancel(orderId),
        reason !== undefined ? { reason } : {}
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}
