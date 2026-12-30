"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiSuccessResponse } from "@/types/api";
import type { CartValidationResult, CartView } from "@/types/domain";

export interface AddCartItemInput {
  storeId: string;
  productId: string;
  quantity: number;
}

export interface CartItemTarget {
  storeId: string;
  productId: string;
}

export interface UpdateCartItemInput extends CartItemTarget {
  quantity: number;
}

/**
 * Fetches the active customer's cart from GET /api/cart.
 * Only enabled when the caller has verified a customer session.
 */
export function useCart(enabled = true) {
  return useQuery({
    queryKey: queryKeys.cart.current,
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<CartView>>(API_ENDPOINTS.cart.root),
    enabled,
  });
}

/**
 * Adds a store product to the customer cart via POST /api/cart/items
 * and refreshes cached cart data on success.
 */
export function useAddCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AddCartItemInput) =>
      apiClient.post<ApiSuccessResponse<CartView>>(
        API_ENDPOINTS.cart.items,
        input
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}

/**
 * Updates an item quantity via PATCH /api/cart/items/:storeId/:productId.
 */
export function useUpdateCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ storeId, productId, quantity }: UpdateCartItemInput) =>
      apiClient.patch<ApiSuccessResponse<CartView>>(
        API_ENDPOINTS.cart.item(storeId, productId),
        { quantity }
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}

/**
 * Removes an item via DELETE /api/cart/items/:storeId/:productId.
 */
export function useRemoveCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ storeId, productId }: CartItemTarget) =>
      apiClient.delete<ApiSuccessResponse<CartView>>(
        API_ENDPOINTS.cart.item(storeId, productId)
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}

/**
 * Clears the entire cart via DELETE /api/cart.
 */
export function useClearCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      apiClient.delete<ApiSuccessResponse<CartView>>(API_ENDPOINTS.cart.root),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}

/**
 * Revalidates cart items (stock, availability, prices) via POST /api/cart/validate.
 */
export function useValidateCart() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      apiClient.post<ApiSuccessResponse<CartValidationResult>>(
        API_ENDPOINTS.cart.validate
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}
