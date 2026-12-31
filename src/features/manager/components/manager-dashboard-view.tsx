"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock3,
  Package,
  Store as StoreIcon,
  Wallet,
} from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { StatusCard } from "@/components/common/status-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StoreOrderStatusBadge } from "@/features/orders/order-status";
import { formatStoreAddress } from "@/features/stores/components/store-address";
import { StoreLogo } from "@/features/stores/components/store-logo";
import { toast } from "sonner";
import { useManagerStoreProducts } from "@/hooks/use-manager-products";
import { useStoreOrders, useUpdateStoreOrderStatus } from "@/hooks/use-orders";
import { useStoreManagerProfile } from "@/hooks/use-store-manager";
import { usePublicStore } from "@/hooks/use-stores";
import { formatCurrency, formatDate, sumDecimalStrings } from "@/lib/format";
import type { StoreOrderStatus } from "@/types/domain";

const STATS_ORDER_LIMIT = 100;
const RECENT_ORDER_COUNT = 5;

const ACTIVE_ORDER_STATUSES: ReadonlySet<StoreOrderStatus> = new Set([
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
]);

function ManagerDashboardSkeleton() {
  return (
    <div
      className="space-y-8"
      aria-busy="true"
      aria-label="Loading store manager dashboard"
    >
      <Skeleton className="h-9 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-28 w-full rounded-lg" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-72 w-full rounded-lg lg:col-span-2" />
        <Skeleton className="h-72 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function ManagerDashboardView() {
  const {
    data: managerRes,
    isPending: isManagerPending,
    isError: isManagerError,
    error: managerError,
    refetch: refetchManager,
  } = useStoreManagerProfile(true);

  const manager = managerRes?.data;
  const storeId = manager?.storeId ?? "";

  const {
    data: storeRes,
    isPending: isStorePending,
    isError: isStoreError,
  } = usePublicStore(storeId);

  const {
    data: productsRes,
    isPending: isProductsPending,
    isError: isProductsError,
    refetch: refetchProducts,
  } = useManagerStoreProducts({ page: 1, limit: 1 }, Boolean(storeId));

  const {
    data: ordersRes,
    isPending: isOrdersPending,
    isError: isOrdersError,
    error: ordersError,
    refetch: refetchOrders,
  } = useStoreOrders({ page: 1, limit: STATS_ORDER_LIMIT }, Boolean(storeId));

  const updateOrderStatus = useUpdateStoreOrderStatus();

  const handleConfirmOrder = (orderId: string, orderNumber: string) => {
    updateOrderStatus.mutate(
      { orderId, status: "confirmed" },
      {
        onSuccess: () => toast.success(`Order ${orderNumber} confirmed.`),
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Failed to confirm order."
          ),
      }
    );
  };

  if (isManagerPending) {
    return <ManagerDashboardSkeleton />;
  }

  if (isManagerError || !manager) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Store Manager Dashboard"
          description="Monitor your store performance, products, and orders."
        />
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load manager profile"
          description={
            managerError instanceof Error
              ? managerError.message
              : "Please verify your session and try again."
          }
          actions={
            <Button variant="outline" onClick={() => void refetchManager()}>
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  if (!storeId) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Store Manager Dashboard"
          description={`Signed in as ${manager.name}`}
          badge={<Badge variant="warning">Unassigned</Badge>}
        />
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="No store assigned"
          description="No store is currently assigned to your account. Contact an administrator to assign a store before managing products or orders."
        />
      </div>
    );
  }

  const store = storeRes?.data;
  const totalProducts = productsRes?.pagination?.total ?? 0;
  const orders = ordersRes?.data ?? [];
  const totalOrders = ordersRes?.pagination?.total ?? 0;
  const currency = orders[0]?.currency ?? "BDT";

  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;
  const activeOrders = orders.filter((order) =>
    ACTIVE_ORDER_STATUSES.has(order.status)
  ).length;
  const deliveredOrders = orders.filter(
    (order) => order.status === "delivered"
  ).length;
  const cancelledOrders = orders.filter(
    (order) => order.status === "cancelled"
  ).length;
  const nonCancelledSales = sumDecimalStrings(
    orders
      .filter((order) => order.status !== "cancelled")
      .map((order) => order.subtotal)
  );
  const recentOrders = orders.slice(0, RECENT_ORDER_COUNT);
  const statsTruncated = totalOrders > orders.length;

  return (
    <div className="space-y-8">
      <PageHeader
        title={store ? store.name : "Store Manager Dashboard"}
        description="Real-time snapshot of your assigned store catalogue and orders."
        badge={
          store ? (
            <Badge variant="soft" className="capitalize">
              {store.status}
            </Badge>
          ) : isStoreError ? (
            <Badge variant="warning">Store Inactive or Unavailable</Badge>
          ) : (
            <Badge variant="secondary">Loading store...</Badge>
          )
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/manager/products"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Manage products
            </Link>
            <Link
              href="/manager/orders"
              className={buttonVariants({ size: "sm" })}
            >
              View orders
            </Link>
          </div>
        }
      />

      {isStoreError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-warning"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <p>
            Public store details could not be loaded. If this store is inactive
            or suspended, contact an administrator for assistance.
          </p>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Assigned Products
            </CardTitle>
            <Boxes className="h-4 w-4 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            {isProductsPending ? (
              <Skeleton className="h-7 w-16" />
            ) : isProductsError ? (
              <button
                type="button"
                onClick={() => void refetchProducts()}
                className="text-xs font-medium text-destructive underline"
              >
                Retry
              </button>
            ) : (
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {totalProducts}
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              Total SKUs listed in your store
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              My Branch Orders
            </CardTitle>
            <Package className="h-4 w-4 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            {isOrdersPending ? (
              <Skeleton className="h-7 w-16" />
            ) : isOrdersError ? (
              <button
                type="button"
                onClick={() => void refetchOrders()}
                className="text-xs font-medium text-destructive underline"
              >
                Retry
              </button>
            ) : (
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {totalOrders}
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              {pendingOrders} pending • {cancelledOrders} cancelled (this branch only)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Orders
            </CardTitle>
            <Clock3 className="h-4 w-4 text-warning" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            {isOrdersPending ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {activeOrders}
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              {deliveredOrders} delivered in loaded orders
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Sales Summary
            </CardTitle>
            <Wallet className="h-4 w-4 text-primary" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            {isOrdersPending ? (
              <Skeleton className="h-7 w-24" />
            ) : (
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {formatCurrency(nonCancelledSales, currency)}
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground">
              {statsTruncated
                ? `From latest ${orders.length} non-cancelled orders`
                : "Non-cancelled store order subtotals"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent orders */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <CardTitle className="text-base">Recent Orders</CardTitle>
              <CardDescription>
                Latest orders containing items from your store.
              </CardDescription>
            </div>
            <Link
              href="/manager/orders"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {isOrdersPending ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-14 w-full" />
                ))}
              </div>
            ) : isOrdersError ? (
              <div className="p-5 text-sm text-destructive">
                {ordersError instanceof Error
                  ? ordersError.message
                  : "Failed to load orders."}
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                No orders have been placed for your store yet.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recentOrders.map((order) => (
                  <li
                    key={order.orderId}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/manager/orders/${encodeURIComponent(order.orderId)}`}
                          className="font-medium tabular-nums text-foreground hover:text-primary hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                        <StoreOrderStatusBadge status={order.status} />
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {order.customer.name} • {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"} •{" "}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                      <span className="font-semibold tabular-nums text-foreground">
                        {formatCurrency(order.subtotal, order.currency)}
                      </span>
                      {order.status === "pending" ? (
                        <Button
                          size="sm"
                          disabled={updateOrderStatus.isPending}
                          onClick={() =>
                            handleConfirmOrder(order.orderId, order.orderNumber)
                          }
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Confirm
                        </Button>
                      ) : null}
                      <Link
                        href={`/manager/orders/${encodeURIComponent(order.orderId)}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        Manage
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Store summary card */}
        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <StoreIcon className="h-4 w-4 text-primary" aria-hidden="true" />
              Store Summary
            </CardTitle>
            <CardDescription>Assigned store overview</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            {isStorePending ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : store ? (
              <>
                <div className="flex items-center gap-3">
                  <StoreLogo
                    name={store.name}
                    logo={store.logo}
                    className="h-12 w-12"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {store.name}
                    </p>
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      {store.slug}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="soft" className="capitalize">
                    <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                    {store.status}
                  </Badge>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="text-muted-foreground">Address</p>
                  <p className="text-foreground">
                    {formatStoreAddress(store.address)}
                  </p>
                </div>
              </>
            ) : (
              <div className="space-y-2 text-sm">
                <p className="text-muted-foreground">Store ID</p>
                <p className="break-all font-mono text-xs text-foreground">
                  {storeId}
                </p>
              </div>
            )}

            <div className="border-t border-border pt-4">
              <Link
                href="/manager/store"
                className={buttonVariants({
                  variant: "outline",
                  size: "sm",
                  className: "w-full",
                })}
              >
                View store profile
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
