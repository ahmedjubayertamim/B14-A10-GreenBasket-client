"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Boxes,
  FolderTree,
  Package,
  Store,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { OrderStatusBadge } from "@/features/orders/order-status";
import {
  useAdminCategories,
  useAdminCustomers,
  useAdminManagers,
  useAdminOrders,
  useAdminProducts,
  useAdminStores,
} from "@/hooks/use-admin";
import { useApiHealth } from "@/hooks/use-api-health";
import { formatCurrency, formatDate, sumDecimalStrings } from "@/lib/format";
import type { OrderStatus } from "@/types/domain";

const STATS_ORDER_LIMIT = 100;
const RECENT_ORDER_COUNT = 5;
const CANCELLED_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "cancelled",
  "partially_cancelled",
]);

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  isPending,
  isError,
  href,
}: {
  title: string;
  value: number | string;
  subtitle: string;
  icon: typeof Store;
  isPending: boolean;
  isError: boolean;
  href?: string;
}) {
  const card = (
    <Card className={href ? "transition-colors hover:border-primary/50" : undefined}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
      </CardHeader>
      <CardContent>
        {isPending ? (
          <Skeleton className="h-7 w-16" />
        ) : isError ? (
          <p className="text-sm font-medium text-destructive">Unavailable</p>
        ) : (
          <p className="text-2xl font-bold tabular-nums text-foreground">
            {value}
          </p>
        )}
        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block focus:outline-none">
        {card}
      </Link>
    );
  }

  return card;
}

export function AdminOverviewView() {
  const {
    data: health,
    isPending: isHealthPending,
    isError: isHealthError,
  } = useApiHealth();

  const storesQuery = useAdminStores({ page: 1, limit: 1 });
  const managersQuery = useAdminManagers({ page: 1, limit: 1 });
  const customersQuery = useAdminCustomers({ page: 1, limit: 1 });
  const categoriesQuery = useAdminCategories({ page: 1, limit: 1 });
  const productsQuery = useAdminProducts({ page: 1, limit: 1 });
  const ordersQuery = useAdminOrders({ page: 1, limit: STATS_ORDER_LIMIT });

  const orders = ordersQuery.data?.data ?? [];
  const totalOrders = ordersQuery.data?.pagination?.total ?? 0;
  const currency = orders[0]?.currency ?? "BDT";
  const nonCancelledSales = sumDecimalStrings(
    orders
      .filter((order) => !CANCELLED_STATUSES.has(order.status))
      .map((order) => order.totalAmount)
  );
  const recentOrders = orders.slice(0, RECENT_ORDER_COUNT);
  const ordersTruncated = totalOrders > orders.length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Dashboard"
        description="Live overview of stores, managers, customers, catalogue, and multi-store orders."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/stores"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Manage stores
            </Link>
            <Link
              href="/admin/managers"
              className={buttonVariants({ size: "sm" })}
            >
              Manage managers
            </Link>
          </div>
        }
      />

      {/* Platform Health */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
              System Health
            </CardTitle>
            <CardDescription>
              Live status from GET /api/health
            </CardDescription>
          </div>
          {isHealthPending ? (
            <Skeleton className="h-6 w-24 rounded-full" />
          ) : isHealthError || !health?.success ? (
            <Badge variant="warning">API Unavailable</Badge>
          ) : (
            <Badge variant="soft">API Connected</Badge>
          )}
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span>
            Database:{" "}
            <strong className="capitalize text-foreground">
              {health?.database ?? (isHealthError ? "disconnected" : "checking")}
            </strong>
          </span>
          {health?.uptime !== undefined && (
            <span>
              Uptime:{" "}
              <strong className="tabular-nums text-foreground">
                {Math.floor(health.uptime / 60)}m
              </strong>
            </span>
          )}
        </CardContent>
      </Card>

      {/* Totals from pagination.total */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          title="Total Stores"
          value={storesQuery.data?.pagination?.total ?? 0}
          subtitle="All active, inactive, and suspended stores"
          icon={Store}
          isPending={storesQuery.isPending}
          isError={storesQuery.isError}
          href="/admin/stores"
        />
        <MetricCard
          title="Store Managers"
          value={managersQuery.data?.pagination?.total ?? 0}
          subtitle="Total manager accounts assigned"
          icon={UserCheck}
          isPending={managersQuery.isPending}
          isError={managersQuery.isError}
          href="/admin/managers"
        />
        <MetricCard
          title="Total Customers"
          value={customersQuery.data?.pagination?.total ?? 0}
          subtitle="Registered customer accounts"
          icon={Users}
          isPending={customersQuery.isPending}
          isError={customersQuery.isError}
          href="/admin/customers"
        />
        <MetricCard
          title="Total Categories"
          value={categoriesQuery.data?.pagination?.total ?? 0}
          subtitle="Active and inactive categories"
          icon={FolderTree}
          isPending={categoriesQuery.isPending}
          isError={categoriesQuery.isError}
          href="/admin/categories"
        />
        <MetricCard
          title="Global Products"
          value={productsQuery.data?.pagination?.total ?? 0}
          subtitle="Master catalogue SKUs"
          icon={Boxes}
          isPending={productsQuery.isPending}
          isError={productsQuery.isError}
          href="/admin/products"
        />
        <MetricCard
          title="Total Orders"
          value={totalOrders}
          subtitle="All platform orders"
          icon={Package}
          isPending={ordersQuery.isPending}
          isError={ordersQuery.isError}
          href="/admin/orders"
        />
      </div>

      {/* Sales Summary & Recent Orders */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Wallet className="h-4 w-4 text-primary" aria-hidden="true" />
              Sales Summary
            </CardTitle>
            <CardDescription>
              Derived from real GET /api/orders responses
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 p-5">
            {ordersQuery.isPending ? (
              <Skeleton className="h-9 w-36" />
            ) : ordersQuery.isError ? (
              <p className="text-sm text-destructive">
                Unable to load order totals.
              </p>
            ) : (
              <>
                <p className="text-3xl font-bold tabular-nums text-foreground">
                  {formatCurrency(nonCancelledSales, currency)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {ordersTruncated
                    ? `Calculated from the latest ${orders.length} of ${totalOrders} orders (excluding cancelled and partially cancelled).`
                    : `Sum of ${orders.filter((o) => !CANCELLED_STATUSES.has(o.status)).length} non-cancelled orders.`}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <CardTitle className="text-base">Recent Orders</CardTitle>
              <CardDescription>
                Latest multi-store orders across the platform.
              </CardDescription>
            </div>
            <Badge variant="outline">
              Showing {recentOrders.length} of {totalOrders}
            </Badge>
          </CardHeader>
          <CardContent className="p-0">
            {ordersQuery.isPending ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-12 w-full" />
                ))}
              </div>
            ) : ordersQuery.isError ? (
              <div className="p-5 text-sm text-destructive">
                Unable to load recent orders.
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                No orders have been placed on the platform yet.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recentOrders.map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium tabular-nums text-foreground">
                          {order.orderNumber}
                        </span>
                        <OrderStatusBadge status={order.status} />
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {order.customer.name} • {order.storeOrders.length}{" "}
                        {order.storeOrders.length === 1 ? "store" : "stores"} •{" "}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/orders/${encodeURIComponent(order.id)}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                      >
                        {formatCurrency(order.totalAmount, order.currency)}
                        <ArrowRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
