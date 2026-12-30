export type NavIconName =
  | "home"
  | "categories"
  | "cart"
  | "user"
  | "mapPin"
  | "package"
  | "layoutDashboard"
  | "store"
  | "users"
  | "boxes"
  | "tags"
  | "shoppingBag"
  | "shield";

export interface NavItem {
  label: string;
  href: string;
  icon: NavIconName;
  exact?: boolean;
}

export const STOREFRONT_NAV_ITEMS: ReadonlyArray<NavItem> = [
  { label: "Home", href: "/", icon: "home", exact: true },
  { label: "Categories", href: "/categories", icon: "categories" },
  { label: "Stores", href: "/stores", icon: "store" },
];

export const CUSTOMER_ACCOUNT_NAV_ITEMS: ReadonlyArray<NavItem> = [
  { label: "Overview", href: "/account", icon: "layoutDashboard", exact: true },
  { label: "Profile", href: "/account/profile", icon: "user", exact: true },
  { label: "Addresses", href: "/account/addresses", icon: "mapPin" },
  { label: "Orders", href: "/account/orders", icon: "package" },
  { label: "Cart", href: "/cart", icon: "cart" },
];

export const STORE_MANAGER_NAV_ITEMS: ReadonlyArray<NavItem> = [
  {
    label: "Overview",
    href: "/manager",
    icon: "layoutDashboard",
    exact: true,
  },
  {
    label: "Store Profile",
    href: "/manager/store",
    icon: "store",
    exact: true,
  },
  {
    label: "Products",
    href: "/manager/products",
    icon: "boxes",
  },
  {
    label: "Orders",
    href: "/manager/orders",
    icon: "package",
  },
];

export const ADMIN_NAV_ITEMS: ReadonlyArray<NavItem> = [
  {
    label: "Overview",
    href: "/admin",
    icon: "layoutDashboard",
    exact: true,
  },
  {
    label: "Stores",
    href: "/admin/stores",
    icon: "store",
  },
  {
    label: "Managers",
    href: "/admin/managers",
    icon: "users",
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: "user",
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: "tags",
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: "boxes",
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: "package",
  },
];
