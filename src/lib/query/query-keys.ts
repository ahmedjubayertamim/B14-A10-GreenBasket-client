/**
 * Centralized TanStack Query key factory for predictable invalidation.
 */
export const queryKeys = {
  health: ["health"] as const,
  categories: {
    all: ["categories"] as const,
    publicList: (params?: Record<string, unknown>) =>
      ["categories", "public", params ?? {}] as const,
    adminList: (params?: Record<string, unknown>) =>
      ["categories", "admin", params ?? {}] as const,
  },
  stores: {
    all: ["stores"] as const,
    list: (params?: Record<string, unknown>) =>
      ["stores", "list", params ?? {}] as const,
    detail: (storeId: string) => ["stores", "detail", storeId] as const,
    catalogue: (storeId: string, params?: Record<string, unknown>) =>
      ["stores", storeId, "products", params ?? {}] as const,
  },
  cart: {
    all: ["cart"] as const,
    current: ["cart", "current"] as const,
  },
  customer: {
    all: ["customer"] as const,
    me: ["customer", "me"] as const,
    adminList: (params?: Record<string, unknown>) =>
      ["customer", "admin", params ?? {}] as const,
  },
  orders: {
    all: ["orders"] as const,
    myList: (params?: Record<string, unknown>) =>
      ["orders", "me", params ?? {}] as const,
    myDetail: (orderId: string) => ["orders", "me", orderId] as const,
    storeList: (params?: Record<string, unknown>) =>
      ["orders", "store", params ?? {}] as const,
    adminList: (params?: Record<string, unknown>) =>
      ["orders", "admin", params ?? {}] as const,
  },
} as const;
