"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiSuccessResponse } from "@/types/api";
import type { CustomerProfile } from "@/types/domain";

export interface UpdateCustomerProfileInput {
  name?: string;
  phone?: string;
}

export interface CreateAddressInput {
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export type UpdateAddressInput = Partial<CreateAddressInput>;

/**
 * Fetches the customer's profile and saved delivery addresses
 * from GET /api/customers/me.
 * Only enabled when the caller has verified a customer session.
 */
export function useCustomerProfile(enabled = true) {
  return useQuery({
    queryKey: queryKeys.customer.profile,
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<CustomerProfile>>(
        API_ENDPOINTS.customers.me
      ),
    enabled,
  });
}

/**
 * Updates supported profile fields (name, phone) via PATCH /api/customers/me.
 */
export function useUpdateCustomerProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateCustomerProfileInput) =>
      apiClient.patch<ApiSuccessResponse<CustomerProfile>>(
        API_ENDPOINTS.customers.me,
        input
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.customer.all,
      });
    },
  });
}

/**
 * Adds a delivery address via POST /api/customers/me/addresses.
 */
export function useAddCustomerAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateAddressInput) =>
      apiClient.post<ApiSuccessResponse<CustomerProfile>>(
        API_ENDPOINTS.customers.myAddresses,
        input
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.customer.all,
      });
    },
  });
}

/**
 * Updates a saved delivery address via PATCH /api/customers/me/addresses/:addressId.
 */
export function useUpdateCustomerAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      addressId,
      input,
    }: {
      addressId: string;
      input: UpdateAddressInput;
    }) =>
      apiClient.patch<ApiSuccessResponse<CustomerProfile>>(
        API_ENDPOINTS.customers.myAddress(addressId),
        input
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.customer.all,
      });
    },
  });
}

/**
 * Sets the default delivery address via PATCH /api/customers/me/addresses/:addressId/default.
 */
export function useSetDefaultAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: string) =>
      apiClient.patch<ApiSuccessResponse<CustomerProfile>>(
        API_ENDPOINTS.customers.setDefaultAddress(addressId)
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.customer.all,
      });
    },
  });
}

/**
 * Removes a saved address via DELETE /api/customers/me/addresses/:addressId.
 */
export function useRemoveCustomerAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: string) =>
      apiClient.delete<ApiSuccessResponse<CustomerProfile>>(
        API_ENDPOINTS.customers.myAddress(addressId)
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.customer.all,
      });
    },
  });
}
