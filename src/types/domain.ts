export type UserRole = "admin" | "store_manager" | "customer";

export type ManagerApprovalStatus = "pending" | "approved" | "rejected";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  storeId?: string | null;
  approvalStatus?: ManagerApprovalStatus | null;
  banned?: boolean | null;
  banReason?: string | null;
  banExpires?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type CategoryStatus = "active" | "inactive";

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  bannerUrl?: string;
  status: CategoryStatus;
  createdAt: string;
  updatedAt: string;
}

export type StoreStatus = "active" | "inactive" | "suspended";

export interface StoreAddress {
  street: string;
  city: string;
  district: string;
  postalCode?: string;
  country: string;
}

export interface Store {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  email: string;
  phone: string;
  address: StoreAddress;
  logo?: string;
  coverImageUrl?: string;
  status: StoreStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerSummary {
  id: string;
  name: string;
  email: string;
  status: "active" | "banned";
  banReason?: string | null;
  banExpires?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  description?: string;
  brand?: string;
  categoryId: string;
  unit: ProductUnit;
  unitPrice?: string;
  images: ProductImage[];
  tags: string[];
  status: "active" | "inactive" | "archived";
  createdAt: string;
  updatedAt: string;
}

export interface PublicProductStoreAvailability {
  storeId: string;
  storeName: string;
  storeSlug: string;
  sellingPrice: string;
  availability: "available";
}

export interface PublicGlobalProduct {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  brand?: string;
  categoryId: string;
  category?: PublicCategorySummary;
  unit: ProductUnit;
  unitPrice?: string;
  images: ProductImage[];
  tags: string[];
  totalActiveStores: number;
  availableStoreCount: number;
  availableInAllStores: boolean;
  availableStores: PublicProductStoreAvailability[];
  minPrice: string | null;
  maxPrice: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Customer-facing store record returned by GET /api/stores/public.
 * Excludes internal contact fields (email, phone).
 */
export interface PublicStore {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  address: StoreAddress;
  logo?: string;
  coverImageUrl?: string;
  status: "active";
  createdAt: string;
  updatedAt: string;
}

export type UploadScope = "product" | "category" | "store" | "profile" | "banner";

export interface UploadedImageResult {
  id: string;
  url: string;
  displayUrl: string;
  width?: number;
  height?: number;
  size: number;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
}

export type ProductUnit =
  | "piece"
  | "kg"
  | "gram"
  | "litre"
  | "ml"
  | "pack"
  | "dozen";

export type ProductAvailability =
  | "available"
  | "out_of_stock"
  | "unavailable";

export interface ProductImage {
  url: string;
  publicId: string;
  alt?: string;
  width?: number;
  height?: number;
}

export interface PublicProductSummary {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  brand?: string;
  unit: ProductUnit;
  images: ProductImage[];
  categoryId: string;
}

export interface PublicCategorySummary {
  _id: string;
  name: string;
  slug: string;
}

export type CustomerCatalogueSort =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "name_asc";

/**
 * Customer-safe store product returned by GET /api/stores/:storeId/products.
 * Excludes internal costPrice, stockQuantity, and lowStockThreshold fields.
 */
export interface PublicStoreProduct {
  _id: string;
  storeId: string;
  productId: string;
  sellingPrice: string;
  availability: ProductAvailability;
  inStock: boolean;
  isFeatured: boolean;
  product?: PublicProductSummary;
  category?: PublicCategorySummary;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemView {
  storeId: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
  addedAt: string;
  updatedAt: string;
}

export interface CartStoreGroup {
  storeId: string;
  itemCount: number;
  totalQuantity: number;
  subtotal: string;
  items: CartItemView[];
}

export interface CartView {
  customerId: string;
  storeGroups: CartStoreGroup[];
  itemCount: number;
  totalQuantity: number;
  subtotal: string;
  updatedAt: string;
}

export type CartIssueCode =
  | "STORE_NOT_FOUND"
  | "STORE_INACTIVE"
  | "PRODUCT_NOT_FOUND"
  | "PRODUCT_INACTIVE"
  | "CATEGORY_INACTIVE"
  | "ASSIGNMENT_NOT_FOUND"
  | "ITEM_UNAVAILABLE"
  | "INSUFFICIENT_STOCK"
  | "PRICE_CHANGED";

export interface CartValidationIssue {
  storeId: string;
  productId: string;
  code: CartIssueCode;
  message: string;
  previousUnitPrice?: string;
  currentUnitPrice?: string;
  requestedQuantity?: number;
  availableStock?: string;
}

export interface CartValidationResult {
  valid: boolean;
  cart: CartView;
  issues: CartValidationIssue[];
}

export interface CustomerAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: "active" | "banned";
  banReason?: string | null;
  banExpires?: string | null;
  addresses: CustomerAddress[];
  defaultAddressId: string | null;
  createdAt: string;
  updatedAt: string;
}

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export type PaymentRecordStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export interface PaymentView {
  id: string;
  transactionId: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  amount: string;
  currency: string;
  paymentMethod: "sslcommerz";
  status: PaymentRecordStatus;
  gatewayResponseRef: string | null;
  cardType: string | null;
  failureReason: string | null;
  validatedAt: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InitializePaymentResult {
  transactionId: string;
  orderId: string;
  orderNumber: string;
  amount: string;
  currency: string;
  paymentMethod: "sslcommerz";
  status: PaymentRecordStatus;
  gatewayUrl: string;
}

export type InventoryStatus =
  | "not_reserved"
  | "reserved"
  | "deducted"
  | "released";

export interface OrderCustomerSnapshot {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

export interface OrderDeliveryAddressSnapshot {
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

export interface OrderItemView {
  productId: string;
  productName: string;
  productSlug: string;
  sku: string;
  unit: ProductUnit;
  quantity: number;
  unitPrice: string;
  lineTotal: string;
  imageUrl?: string;
}

export interface StoreOrderSummaryView {
  storeOrderId: string;
  storeId: string;
  storeName: string;
  storeSlug: string;
  status: StoreOrderStatus;
  subtotal: string;
  items: OrderItemView[];
  statusHistory: Array<{
    status: StoreOrderStatus;
    changedBy: string;
    changedByRole: string;
    reason?: string;
    changedAt: string;
  }>;
}

export interface OrderView {
  id: string;
  orderNumber: string;
  customerId: string;
  status: OrderStatus;
  currency: string;
  subtotal: string;
  deliveryFee: string;
  totalAmount: string;
  paymentStatus: PaymentStatus;
  inventoryStatus: InventoryStatus;
  customer: OrderCustomerSnapshot;
  deliveryAddress: OrderDeliveryAddressSnapshot;
  storeOrders: StoreOrderSummaryView[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "partially_cancelled"
  | "delivered"
  | "cancelled";

export type StoreOrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type ManagerStatus = "active" | "inactive";

/**
 * Store manager profile returned by GET /api/store-managers/me.
 */
export interface StoreManagerProfile {
  id: string;
  name: string;
  email: string;
  role: "store_manager";
  storeId: string | null;
  approvalStatus?: ManagerApprovalStatus;
  status: ManagerStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * Store-product management record returned by GET /api/store-products.
 * Financial and inventory fields are exact decimal strings.
 */
export interface StoreProductRecord {
  _id: string;
  storeId: string;
  productId: string;
  sellingPrice: string;
  costPrice?: string;
  stockQuantity: string;
  lowStockThreshold: string;
  availability: ProductAvailability;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderStatusHistoryEntry {
  status: StoreOrderStatus;
  changedBy: string;
  changedByRole: string;
  reason?: string;
  changedAt: string;
}

/**
 * Store-manager isolated order view returned by GET /api/orders/store
 * and GET /api/orders/store/:id.
 */
export interface StoreOrderView {
  orderId: string;
  orderNumber: string;
  storeOrderId: string;
  storeId: string;
  storeName: string;
  storeSlug: string;
  status: StoreOrderStatus;
  currency: string;
  subtotal: string;
  paymentStatus: PaymentStatus;
  inventoryStatus: InventoryStatus;
  customer: {
    id: string;
    name: string;
    phone?: string;
  };
  deliveryAddress: OrderDeliveryAddressSnapshot;
  items: OrderItemView[];
  statusHistory: OrderStatusHistoryEntry[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

