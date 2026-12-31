/**
 * Centralized backend REST API endpoint paths.
 * Keep in sync with `server/src/app.ts` and module route files.
 */
export const API_ENDPOINTS = {
  health: "/api/health",
  auth: {
    base: "/api/auth",
    getSession: "/api/auth/get-session",
  },
  protected: {
    me: "/api/protected/me",
    admin: "/api/protected/admin",
    storeManager: "/api/protected/store-manager",
  },
  admin: {
    overview: "/api/admin/overview",
  },
  uploads: {
    image: "/api/uploads/image",
  },
  categories: {
    publicList: "/api/categories",
    publicById: (id: string) => `/api/categories/${id}`,
    adminList: "/api/admin/categories",
    adminById: (id: string) => `/api/admin/categories/${id}`,
    create: "/api/categories",
    update: (id: string) => `/api/categories/${id}`,
    remove: (id: string) => `/api/categories/${id}`,
  },
  stores: {
    list: "/api/stores",
    byId: (id: string) => `/api/stores/${id}`,
    publicList: "/api/stores/public",
    publicById: (id: string) => `/api/stores/public/${id}`,
    publicProducts: (storeId: string) => `/api/stores/${storeId}/products`,
    publicProductById: (storeId: string, productId: string) =>
      `/api/stores/${storeId}/products/${productId}`,
  },
  storeManagers: {
    register: "/api/store-managers/register",
    list: "/api/store-managers",
    me: "/api/store-managers/me",
    byId: (id: string) => `/api/store-managers/${id}`,
    reassignStore: (id: string) => `/api/store-managers/${id}/store`, 
    updateApproval: (id: string) => `/api/store-managers/${id}/approval`,
    updateStatus: (id: string) => `/api/store-managers/${id}/status`,
  },
  products: {
    publicList: "/api/products/public",
    list: "/api/products",
    byId: (id: string) => `/api/products/${id}`,
    archive: (id: string) => `/api/products/${id}/archive`,
  },
  storeProducts: {
    list: "/api/store-products",
    assignAll: "/api/store-products/assign-all",
    byId: (id: string) => `/api/store-products/${id}`,
    pricing: (id: string) => `/api/store-products/${id}/pricing`,
    inventory: (id: string) => `/api/store-products/${id}/inventory`,
    availability: (id: string) => `/api/store-products/${id}/availability`,
    featured: (id: string) => `/api/store-products/${id}/featured`,
  },
  cart: {
    root: "/api/cart",
    items: "/api/cart/items",
    item: (storeId: string, productId: string) =>
      `/api/cart/items/${storeId}/${productId}`,
    validate: "/api/cart/validate",
  },
  customers: {
    me: "/api/customers/me",
    myAddresses: "/api/customers/me/addresses",
    myAddress: (addressId: string) => `/api/customers/me/addresses/${addressId}`,
    setDefaultAddress: (addressId: string) =>
      `/api/customers/me/addresses/${addressId}/default`,
    adminList: "/api/customers",
    adminById: (id: string) => `/api/customers/${id}`,
    adminStatus: (id: string) => `/api/customers/${id}/status`,
  },
  orders: {
    create: "/api/orders",
    myList: "/api/orders/me",
    myById: (id: string) => `/api/orders/me/${id}`,
    myCancel: (id: string) => `/api/orders/me/${id}/cancel`,
    storeList: "/api/orders/store",
    storeById: (id: string) => `/api/orders/store/${id}`,
    storeStatus: (id: string) => `/api/orders/store/${id}/status`,
    adminList: "/api/orders",
    adminById: (id: string) => `/api/orders/${id}`,
    adminStoreStatus: (id: string, storeId: string) =>
      `/api/orders/${id}/stores/${storeId}/status`,
    adminCancel: (id: string) => `/api/orders/${id}/cancel`,
  },
  payments: {
    initSslCommerz: "/api/payments/sslcommerz/init",
    byOrderId: (orderId: string) => `/api/payments/orders/${orderId}`,
  },
} as const;


