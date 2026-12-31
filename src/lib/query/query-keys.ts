/**
 * Centralized TanStack Query key factory for predictable invalidation.
 */
export const queryKeys = {
  health: ["health"] as const,
  admin: {
    all: ["admin"] as const,
    overview: (days: number) => ["admin", "overview", days] as const,
  },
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
    publicList: (params?: Record<string, unknown>) =>
      ["stores", "public", "list", params ?? {}] as const,
    publicDetail: (storeId: string) =>
      ["stores", "public", "detail", storeId] as const,
    catalogue: (storeId: string, params?: Record<string, unknown>) =>
      ["stores", storeId, "products", params ?? {}] as const,
    catalogueDetail: (storeId: string, productId: string) =>
      ["stores", storeId, "products", "detail", productId] as const,
  },
  cart: {
    all: ["cart"] as const,
    current: ["cart", "current"] as const,
    validation: ["cart", "validation"] as const,
  },
  customer: {
    all: ["customer"] as const,
    me: ["customer", "me"] as const,
    profile: ["customer", "profile"] as const,
    adminList: (params?: Record<string, unknown>) =>
      ["customer", "admin", params ?? {}] as const,
    adminDetail: (id: string) => ["customer", "admin", id] as const,
  },
  orders: {
    all: ["orders"] as const,
    myList: (params?: Record<string, unknown>) =>
      ["orders", "me", params ?? {}] as const,
    myDetail: (orderId: string) => ["orders", "me", orderId] as const,
    storeList: (params?: Record<string, unknown>) =>
      ["orders", "store", params ?? {}] as const,
    storeDetail: (orderId: string) => ["orders", "store", orderId] as const,
    adminList: (params?: Record<string, unknown>) =>
      ["orders", "admin", params ?? {}] as const,
    adminDetail: (orderId: string) => ["orders", "admin", orderId] as const,
  },
  storeManager: {
    all: ["storeManager"] as const,
    me: ["storeManager", "me"] as const,
    adminList: (params?: Record<string, unknown>) =>
      ["storeManager", "admin", params ?? {}] as const,
    adminDetail: (id: string) => ["storeManager", "admin", id] as const,
  },
  products: {
    all: ["products"] as const,
    publicList: (params?: Record<string, unknown>) =>
      ["products", "public", params ?? {}] as const,
    adminList: (params?: Record<string, unknown>) =>
      ["products", "admin", params ?? {}] as const,
    adminDetail: (id: string) => ["products", "admin", id] as const,
  },
  storeProducts: {
    all: ["storeProducts"] as const,
    list: (params?: Record<string, unknown>) =>
      ["storeProducts", "list", params ?? {}] as const,
    detail: (id: string) => ["storeProducts", "detail", id] as const,
  },
  payments: {
    all: ["payments"] as const,
    byOrderId: (orderId: string) => ["payments", "order", orderId] as const,
  },
} as const;
