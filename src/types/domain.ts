export type UserRole = "admin" | "store_manager" | "customer";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  storeId?: string | null;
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
  status: CategoryStatus;
  createdAt: string;
  updatedAt: string;
}

export type StoreStatus = "active" | "inactive" | "suspended";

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

export interface PublicStoreProduct {
  _id: string;
  storeId: string;
  productId: string;
  sellingPrice: string;
  availability: ProductAvailability;
  isFeatured: boolean;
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
