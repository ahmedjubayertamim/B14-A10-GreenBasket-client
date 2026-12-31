"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { queryKeys } from "@/lib/query/query-keys";
import type { ApiSuccessResponse } from "@/types/api";
import type {
  Category,
  CategoryStatus,
  CustomerProfile,
  CustomerSummary,
  ManagerStatus,
  OrderStatus,
  OrderView,
  Product,
  ProductAvailability,
  ProductImage,
  ProductUnit,
  Store,
  StoreAddress,
  StoreManagerProfile,
  StoreOrderStatus,
  StoreProductRecord,
  StoreStatus,
} from "@/types/domain";

// ── Admin Overview ─────────────────────────────────────────────────────────

export interface AdminOverviewData {
  rangeDays: number;
  counts: {
    totalCustomers: number;
    totalManagers: number;
    totalStores: number;
    totalProducts: number;
    totalCategories: number;
    totalOrders: number;
    pendingOrders: number;
    deliveredOrders: number;
  };
  revenue: {
    totalVerifiedRevenue: string;
    currency: string;
    paidTransactionsCount: number;
  };
  revenueChart: Array<{
    date: string;
    revenue: string;
    transactions: number;
  }>;
  orderStatsChart: Array<{
    date: string;
    orders: number;
    delivered: number;
    cancelled: number;
  }>;
  orderStatusBreakdown: Record<string, number>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    storeCount: number;
    totalAmount: string;
    currency: string;
    status: OrderStatus;
    paymentStatus: string;
    createdAt: string;
  }>;
  recentTransactions: Array<{
    id: string;
    transactionId: string;
    orderId: string;
    orderNumber: string;
    amount: string;
    currency: string;
    paymentMethod: string;
    status: string;
    paidAt: string | null;
    createdAt: string;
  }>;
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    banned: boolean;
    createdAt: string;
  }>;
  storePerformance: Array<{
    storeId: string;
    storeName: string;
    orderCount: number;
    deliveredCount: number;
    grossSales: string;
    currency: string;
  }>;
}

export function useAdminOverview(days: 7 | 30 | 90 = 30, enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.overview(days),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<AdminOverviewData>>(
        API_ENDPOINTS.admin.overview,
        { query: { days } }
      ),
    enabled,
  });
}

// ── Stores ─────────────────────────────────────────────────────────────────

export interface AdminStoresQuery {
  search?: string;
  status?: StoreStatus;
  page?: number;
  limit?: number;
}

export interface CreateStorePayload {
  name: string;
  slug: string;
  description?: string;
  email: string;
  phone: string;
  address: StoreAddress;
  logo?: string;
  coverImageUrl?: string;
}

export interface UpdateStorePayload {
  name?: string;
  slug?: string;
  description?: string;
  email?: string;
  phone?: string;
  address?: StoreAddress;
  logo?: string;
  coverImageUrl?: string;
  status?: StoreStatus;
}

export function useAdminStores(query: AdminStoresQuery = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.stores.list({ ...query }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<Store[]>>(API_ENDPOINTS.stores.list, {
        query: { ...query },
      }),
    enabled,
  });
}

export function useAdminStore(storeId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.stores.detail(storeId),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<Store>>(
        API_ENDPOINTS.stores.byId(storeId)
      ),
    enabled: Boolean(storeId) && enabled,
  });
}

export function useCreateStore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateStorePayload) =>
      apiClient.post<ApiSuccessResponse<Store>>(
        API_ENDPOINTS.stores.list,
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}

export function useUpdateStore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateStorePayload;
    }) =>
      apiClient.patch<ApiSuccessResponse<Store>>(
        API_ENDPOINTS.stores.byId(id),
        payload
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.stores.detail(variables.id),
      });
    },
  });
}

export function useDeleteStore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ success: true; message: string }>(
        API_ENDPOINTS.stores.byId(id)
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}

// ── Store Managers ─────────────────────────────────────────────────────────

export interface AdminManagersQuery {
  search?: string;
  storeId?: string;
  page?: number;
  limit?: number;
}

export interface CreateManagerPayload {
  name: string;
  email: string;
  password: string;
  storeId: string;
}

export function useAdminManagers(
  query: AdminManagersQuery = {},
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.storeManager.adminList({ ...query }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<StoreManagerProfile[]>>(
        API_ENDPOINTS.storeManagers.list,
        { query: { ...query } }
      ),
    enabled,
  });
}

export function useAdminManager(managerId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.storeManager.adminDetail(managerId),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<StoreManagerProfile>>(
        API_ENDPOINTS.storeManagers.byId(managerId)
      ),
    enabled: Boolean(managerId) && enabled,
  });
}

export function useCreateManager() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateManagerPayload) =>
      apiClient.post<ApiSuccessResponse<StoreManagerProfile>>(
        API_ENDPOINTS.storeManagers.list,
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeManager.all,
      });
    },
  });
}

export function useReassignManager() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, storeId }: { id: string; storeId: string }) =>
      apiClient.patch<ApiSuccessResponse<StoreManagerProfile>>(
        API_ENDPOINTS.storeManagers.reassignStore(id),
        { storeId }
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeManager.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeManager.adminDetail(variables.id),
      });
    },
  });
}

export function useUpdateManagerApproval() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      approvalStatus,
    }: {
      id: string;
      approvalStatus: "approved" | "rejected";
    }) =>
      apiClient.patch<ApiSuccessResponse<StoreManagerProfile>>(
        API_ENDPOINTS.storeManagers.updateApproval(id),
        { approvalStatus }
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeManager.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeManager.adminDetail(variables.id),
      });
    },
  });
}

export function useUpdateManagerStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
      banReason,
    }: {
      id: string;
      status: ManagerStatus;
      banReason?: string;
    }) =>
      apiClient.patch<ApiSuccessResponse<StoreManagerProfile>>(
        API_ENDPOINTS.storeManagers.updateStatus(id),
        {
          status,
          ...(banReason !== undefined && banReason.trim() !== ""
            ? { banReason: banReason.trim() }
            : {}),
        }
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeManager.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeManager.adminDetail(variables.id),
      });
    },
  });
}

export function useDeleteManager() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ success: true; message: string }>(
        API_ENDPOINTS.storeManagers.byId(id)
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeManager.all,
      });
    },
  });
}

// ── Customers ──────────────────────────────────────────────────────────────

export function useAdminCustomers(
  query: {
    page?: number;
    limit?: number;
    search?: string;
    status?: "active" | "banned";
  } = {},
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.customer.adminList({ ...query }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<CustomerSummary[]>>(
        API_ENDPOINTS.customers.adminList,
        { query: { ...query } }
      ),
    enabled,
  });
}

export function useAdminCustomer(customerId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.customer.adminDetail(customerId),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<CustomerProfile>>(
        API_ENDPOINTS.customers.adminById(customerId)
      ),
    enabled: Boolean(customerId) && enabled,
  });
}

export function useUpdateCustomerStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
      banReason,
    }: {
      id: string;
      status: "active" | "banned";
      banReason?: string;
    }) =>
      apiClient.patch<ApiSuccessResponse<CustomerProfile>>(
        API_ENDPOINTS.customers.adminStatus(id),
        {
          status,
          ...(banReason !== undefined && banReason.trim() !== ""
            ? { banReason: banReason.trim() }
            : {}),
        }
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.customer.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.customer.adminDetail(variables.id),
      });
    },
  });
}

// ── Categories ─────────────────────────────────────────────────────────────

export interface CategoryPayload {
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  bannerUrl?: string;
  status?: CategoryStatus;
}

export function useAdminCategories(
  query: {
    page?: number;
    limit?: number;
    search?: string;
    status?: CategoryStatus;
  } = {},
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.categories.adminList({ ...query }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<Category[]>>(
        API_ENDPOINTS.categories.adminList,
        { query: { ...query } }
      ),
    enabled,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CategoryPayload) =>
      apiClient.post<ApiSuccessResponse<Category>>(
        API_ENDPOINTS.categories.create,
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CategoryPayload>;
    }) =>
      apiClient.patch<ApiSuccessResponse<Category>>(
        API_ENDPOINTS.categories.update(id),
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ success: true; message: string }>(
        API_ENDPOINTS.categories.remove(id)
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    },
  });
}

// ── Global Products & Store Assignments ────────────────────────────────────

export interface AdminProductsQuery {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  unit?: ProductUnit;
  status?: "active" | "inactive" | "archived";
  brand?: string;
}

export interface ProductPayload {
  name: string;
  slug: string;
  sku: string;
  description?: string;
  brand?: string;
  categoryId: string;
  unit: ProductUnit;
  unitPrice?: string;
  images?: ProductImage[];
  status?: "active" | "inactive" | "archived";
  tags?: string[];
}

export interface AssignStoreProductPayload {
  storeId: string;
  productId: string;
  sellingPrice: string;
  costPrice?: string;
  stockQuantity: string;
  lowStockThreshold?: string;
  availability?: ProductAvailability;
  isFeatured?: boolean;
}

export interface UpdateStoreProductPayload {
  sellingPrice?: string;
  costPrice?: string;
  stockQuantity?: string;
  lowStockThreshold?: string;
  availability?: ProductAvailability;
  isFeatured?: boolean;
}

export function useAdminProducts(
  query: AdminProductsQuery = {},
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.products.adminList({ ...query }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<Product[]>>(
        API_ENDPOINTS.products.list,
        { query: { ...query } }
      ),
    enabled,
  });
}

export function useAdminProduct(productId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.products.adminDetail(productId),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<Product>>(
        API_ENDPOINTS.products.byId(productId)
      ),
    enabled: Boolean(productId) && enabled,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ProductPayload) =>
      apiClient.post<ApiSuccessResponse<Product>>(
        API_ENDPOINTS.products.list,
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<ProductPayload>;
    }) =>
      apiClient.patch<ApiSuccessResponse<Product>>(
        API_ENDPOINTS.products.byId(id),
        payload
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.products.adminDetail(variables.id),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}

export function useArchiveProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.patch<ApiSuccessResponse<Product>>(
        API_ENDPOINTS.products.archive(id),
        {}
      ),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.products.adminDetail(id),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ success: true; message: string }>(
        API_ENDPOINTS.products.byId(id)
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
    },
  });
}

export function useAdminStoreProductsForStore(
  storeId: string,
  productId?: string,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.storeProducts.list({
      storeId,
      productId,
      page: 1,
      limit: 100,
    }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<StoreProductRecord[]>>(
        API_ENDPOINTS.storeProducts.list,
        {
          query: {
            storeId,
            productId: productId || undefined,
            page: 1,
            limit: 100,
          },
        }
      ),
    enabled: Boolean(storeId) && enabled,
  });
}

export interface AssignProductToAllStoresPayload {
  productId: string;
  sellingPrice: string;
  costPrice?: string;
  stockQuantity: string;
  lowStockThreshold?: string;
  availability?: ProductAvailability;
  isFeatured?: boolean;
}

export interface AssignProductToAllStoresResult {
  totalActiveStores: number;
  assignedCount: number;
  skippedCount: number;
  failedCount: number;
}

export function useAssignProductToAllStores() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AssignProductToAllStoresPayload) =>
      apiClient.post<ApiSuccessResponse<AssignProductToAllStoresResult>>(
        API_ENDPOINTS.storeProducts.assignAll,
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeProducts.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.products.all,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.stores.all,
      });
    },
  });
}

export function useAssignProductToStore() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AssignStoreProductPayload) =>
      apiClient.post<ApiSuccessResponse<StoreProductRecord>>(
        API_ENDPOINTS.storeProducts.list,
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeProducts.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}

export function useAdminUpdateStoreProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateStoreProductPayload;
    }) =>
      apiClient.patch<ApiSuccessResponse<StoreProductRecord>>(
        API_ENDPOINTS.storeProducts.byId(id),
        payload
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeProducts.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}

export function useAdminDeleteStoreProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<{ success: true; message: string }>(
        API_ENDPOINTS.storeProducts.byId(id)
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.storeProducts.all,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.stores.all });
    },
  });
}

// ── Multi-Store Orders ─────────────────────────────────────────────────────

export function useAdminOrders(
  query: {
    page?: number;
    limit?: number;
    status?: OrderStatus;
    search?: string;
    storeId?: string;
    customerId?: string;
  } = {},
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.orders.adminList({ ...query }),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<OrderView[]>>(
        API_ENDPOINTS.orders.adminList,
        { query: { ...query } }
      ),
    enabled,
  });
}

export function useAdminOrder(orderId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.orders.adminDetail(orderId),
    queryFn: () =>
      apiClient.get<ApiSuccessResponse<OrderView>>(
        API_ENDPOINTS.orders.adminById(orderId)
      ),
    enabled: Boolean(orderId) && enabled,
  });
}

export function useAdminUpdateStoreOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      orderId,
      storeId,
      status,
      reason,
    }: {
      orderId: string;
      storeId: string;
      status: StoreOrderStatus;
      reason?: string;
    }) =>
      apiClient.patch<ApiSuccessResponse<OrderView>>(
        API_ENDPOINTS.orders.adminStoreStatus(orderId, storeId),
        {
          status,
          ...(reason !== undefined && reason.trim() !== ""
            ? { reason: reason.trim() }
            : {}),
        }
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.orders.adminDetail(variables.orderId),
      });
    },
  });
}

export function useAdminCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason?: string }) =>
      apiClient.patch<ApiSuccessResponse<OrderView>>(
        API_ENDPOINTS.orders.adminCancel(orderId),
        reason !== undefined && reason.trim() !== ""
          ? { reason: reason.trim() }
          : {}
      ),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.orders.adminDetail(variables.orderId),
      });
    },
  });
}
