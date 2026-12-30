"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  CreditCard,
  Package,
  Store,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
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
import { OrderStatusBadge } from "@/features/orders/order-status";
import { useAdminOverview } from "@/hooks/use-admin";
import { useApiHealth } from "@/hooks/use-api-health";
import { formatCurrency, formatDate } from "@/lib/format";

type RangeOption = 7 | 30 | 90;

const RANGE_OPTIONS: ReadonlyArray<RangeOption> = [7, 30, 90];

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
    <Card
      className={
        href ? "transition-colors hover:border-primary/50" : undefined
      }
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
      </CardHeader>
      <CardContent>
        {isPending ? (
          <Skeleton className="h-7 w-20" />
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

function RevenueBarChart({
  data,
  currency,
}: {
  data: Array<{ date: string; revenue: string; transactions: number }>;
  currency: string;
}) {
  const numericValues = data.map((point) => Number(point.revenue) || 0);
  const maxValue = Math.max(...numericValues, 0);
  const hasData = maxValue > 0;

  if (!hasData) {
    return (
      <div className="flex h-44 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground">
        No verified payment revenue recorded in this period.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        className="flex h-44 items-end gap-1 rounded-md border border-border bg-muted/20 p-3"
        role="img"
        aria-label="Daily verified revenue bar chart"
      >
        {data.map((point, index) => {
          const val = numericValues[index];
          const heightPct = val > 0 ? Math.max((val / maxValue) * 100, 6) : 0;
          return (
            <div
              key={point.date}
              className="group relative flex h-full flex-1 items-end"
              title={`${point.date}: ${formatCurrency(point.revenue, currency)} (${point.transactions} paid)`}
            >
              <div
                className="w-full rounded-t-sm bg-primary/80 transition-colors group-hover:bg-primary"
                style={{ height: `${heightPct}%` }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{data[0]?.date}</span>
        <span>Peak: {formatCurrency(maxValue.toFixed(2), currency)}</span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
}

function OrderStatsChart({
  data,
}: {
  data: Array<{
    date: string;
    orders: number;
    delivered: number;
    cancelled: number;
  }>;
}) {
  const maxOrders = Math.max(...data.map((point) => point.orders), 0);

  if (maxOrders === 0) {
    return (
      <div className="flex h-44 items-center justify-center rounded-md border border-dashed border-border text-sm text-muted-foreground">
        No orders placed in this period.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div
        className="flex h-44 items-end gap-1 rounded-md border border-border bg-muted/20 p-3"
        role="img"
        aria-label="Daily order volume bar chart"
      >
        {data.map((point) => {
          const totalPct =
            point.orders > 0
              ? Math.max((point.orders / maxOrders) * 100, 6)
              : 0;
          const deliveredPct =
            point.orders > 0 ? (point.delivered / point.orders) * 100 : 0;
          return (
            <div
              key={point.date}
              className="group relative flex h-full flex-1 items-end"
              title={`${point.date}: ${point.orders} orders (${point.delivered} delivered, ${point.cancelled} cancelled)`}
            >
              <div
                className="flex w-full flex-col justify-end overflow-hidden rounded-t-sm bg-emerald-200 dark:bg-emerald-950"
                style={{ height: `${totalPct}%` }}
              >
                <div
                  className="w-full bg-primary transition-colors group-hover:bg-primary/90"
                  style={{ height: `${deliveredPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{data[0]?.date}</span>
        <span className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
            Delivered
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-200 dark:bg-emerald-950" />
            Other orders
          </span>
        </span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
    </div>
  );
}

const ROLE_LABELS: Record<string, string> = {
  admin: "Admin",
  store_manager: "Manager",
  customer: "Customer",
};

const PAYMENT_STATUS_VARIANT: Record<
  string,
  "soft" | "warning" | "outline" | "destructive"
> = {
  paid: "soft",
  pending: "warning",
  initiated: "warning",
  failed: "destructive",
  cancelled: "outline",
};

export function AdminOverviewView() {
  const [rangeDays, setRangeDays] = useState<RangeOption>(30);

  const {
    data: health,
    isPending: isHealthPending,
    isError: isHealthError,
  } = useApiHealth();

  const overviewQuery = useAdminOverview(rangeDays);
  const overview = overviewQuery.data?.data;
  const counts = overview?.counts;
  const revenue = overview?.revenue;
  const currency = revenue?.currency ?? "BDT";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Dashboard"
        description="Real-time platform overview powered by MongoDB aggregations."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex rounded-md border border-border bg-background p-0.5"
              role="group"
              aria-label="Chart date range"
            >
              {RANGE_OPTIONS.map((days) => (
                <Button
                  key={days}
                  type="button"
                  size="sm"
                  variant={rangeDays === days ? "default" : "ghost"}
                  className="h-7 px-2.5 text-xs"
                  onClick={() => setRangeDays(days)}
                >
                  {days}d
                </Button>
              ))}
            </div>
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

      {/* System Health */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
              System Health
            </CardTitle>
            <CardDescription>Live status from GET /api/health</CardDescription>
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
              {health?.database ??
                (isHealthError ? "disconnected" : "checking")}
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

      {/* Primary KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Verified Revenue"
          value={
            revenue
              ? formatCurrency(revenue.totalVerifiedRevenue, currency)
              : formatCurrency("0.00", currency)
          }
          subtitle={`${revenue?.paidTransactionsCount ?? 0} verified paid transactions`}
          icon={Wallet}
          isPending={overviewQuery.isPending}
          isError={overviewQuery.isError}
          href="/admin/orders"
        />
        <MetricCard
          title="Total Orders"
          value={counts?.totalOrders ?? 0}
          subtitle="All platform orders"
          icon={Package}
          isPending={overviewQuery.isPending}
          isError={overviewQuery.isError}
          href="/admin/orders"
        />
        <MetricCard
          title="Pending Orders"
          value={counts?.pendingOrders ?? 0}
          subtitle="Awaiting confirmation or fulfillment"
          icon={Clock}
          isPending={overviewQuery.isPending}
          isError={overviewQuery.isError}
          href="/admin/orders"
        />
        <MetricCard
          title="Delivered Orders"
          value={counts?.deliveredOrders ?? 0}
          subtitle="Completed deliveries"
          icon={CheckCircle2}
          isPending={overviewQuery.isPending}
          isError={overviewQuery.isError}
          href="/admin/orders"
        />
        <MetricCard
          title="Total Customers"
          value={counts?.totalCustomers ?? 0}
          subtitle="Registered customer accounts"
          icon={Users}
          isPending={overviewQuery.isPending}
          isError={overviewQuery.isError}
          href="/admin/customers"
        />
        <MetricCard
          title="Store Managers"
          value={counts?.totalManagers ?? 0}
          subtitle="Manager accounts across stores"
          icon={UserCheck}
          isPending={overviewQuery.isPending}
          isError={overviewQuery.isError}
          href="/admin/managers"
        />
        <MetricCard
          title="Total Stores"
          value={counts?.totalStores ?? 0}
          subtitle="Active, inactive, and suspended"
          icon={Store}
          isPending={overviewQuery.isPending}
          isError={overviewQuery.isError}
          href="/admin/stores"
        />
        <MetricCard
          title="Total Products"
          value={counts?.totalProducts ?? 0}
          subtitle={`Across ${counts?.totalCategories ?? 0} categories`}
          icon={Boxes}
          isPending={overviewQuery.isPending}
          isError={overviewQuery.isError}
          href="/admin/products"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
              Verified Revenue ({rangeDays}d)
            </CardTitle>
            <CardDescription>
              Daily sum of verified successful payments.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            {overviewQuery.isPending ? (
              <Skeleton className="h-48 w-full" />
            ) : overviewQuery.isError ? (
              <p className="text-sm text-destructive">
                Unable to load revenue chart.
              </p>
            ) : (
              <RevenueBarChart
                data={overview?.revenueChart ?? []}
                currency={currency}
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Package className="h-4 w-4 text-primary" aria-hidden="true" />
              Order Statistics ({rangeDays}d)
            </CardTitle>
            <CardDescription>
              Daily orders placed vs. delivered.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            {overviewQuery.isPending ? (
              <Skeleton className="h-48 w-full" />
            ) : overviewQuery.isError ? (
              <p className="text-sm text-destructive">
                Unable to load order statistics.
              </p>
            ) : (
              <OrderStatsChart data={overview?.orderStatsChart ?? []} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders & Recent Transactions */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <CardTitle className="text-base">Recent Orders</CardTitle>
              <CardDescription>Latest multi-store orders.</CardDescription>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {overviewQuery.isPending ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-12 w-full" />
                ))}
              </div>
            ) : overviewQuery.isError ? (
              <div className="p-5 text-sm text-destructive">
                Unable to load recent orders.
              </div>
            ) : (overview?.recentOrders.length ?? 0) === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                No orders have been placed yet.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {overview?.recentOrders.map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium tabular-nums text-foreground">
                          {order.orderNumber}
                        </span>
                        <OrderStatusBadge status={order.status} />
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {order.customerName} • {order.storeCount}{" "}
                        {order.storeCount === 1 ? "store" : "stores"} •{" "}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <Link
                      href={`/admin/orders/${encodeURIComponent(order.id)}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                    >
                      {formatCurrency(order.totalAmount, order.currency)}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                Recent Transactions
              </CardTitle>
              <CardDescription>
                Latest payment records from MongoDB.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {overviewQuery.isPending ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-12 w-full" />
                ))}
              </div>
            ) : overviewQuery.isError ? (
              <div className="p-5 text-sm text-destructive">
                Unable to load recent transactions.
              </div>
            ) : (overview?.recentTransactions.length ?? 0) === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                No payment transactions recorded yet.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {overview?.recentTransactions.map((tx) => (
                  <li
                    key={tx.id}
                    className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-mono text-xs font-medium text-foreground">
                          {tx.transactionId}
                        </span>
                        <Badge
                          variant={
                            PAYMENT_STATUS_VARIANT[tx.status] ?? "outline"
                          }
                        >
                          {tx.status}
                        </Badge>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {tx.orderNumber} • {tx.paymentMethod.toUpperCase()} •{" "}
                        {formatDate(tx.createdAt)}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-medium tabular-nums text-foreground">
                      {formatCurrency(tx.amount, tx.currency)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Registered Users & Store Performance */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserPlus className="h-4 w-4 text-primary" aria-hidden="true" />
                Recent Registered Users
              </CardTitle>
              <CardDescription>Newest accounts on the platform.</CardDescription>
            </div>
            <Link
              href="/admin/customers"
              className="text-xs font-medium text-primary hover:underline"
            >
              View customers
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {overviewQuery.isPending ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-12 w-full" />
                ))}
              </div>
            ) : overviewQuery.isError ? (
              <div className="p-5 text-sm text-destructive">
                Unable to load recent users.
              </div>
            ) : (overview?.recentUsers.length ?? 0) === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                No registered users found.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {overview?.recentUsers.map((user) => (
                  <li
                    key={user.id}
                    className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={user.banned ? "destructive" : "soft"}>
                        {ROLE_LABELS[user.role] ?? user.role}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Store className="h-4 w-4 text-primary" aria-hidden="true" />
                Store Performance
              </CardTitle>
              <CardDescription>
                Top stores by non-cancelled order subtotals.
              </CardDescription>
            </div>
            <Link
              href="/admin/stores"
              className="text-xs font-medium text-primary hover:underline"
            >
              View stores
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {overviewQuery.isPending ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-12 w-full" />
                ))}
              </div>
            ) : overviewQuery.isError ? (
              <div className="p-5 text-sm text-destructive">
                Unable to load store performance.
              </div>
            ) : (overview?.storePerformance.length ?? 0) === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                No store order performance data yet.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {overview?.storePerformance.map((store) => (
                  <li
                    key={store.storeId}
                    className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/stores/${encodeURIComponent(store.storeId)}`}
                        className="truncate text-sm font-medium text-foreground hover:text-primary hover:underline"
                      >
                        {store.storeName}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {store.orderCount}{" "}
                        {store.orderCount === 1 ? "order" : "orders"} •{" "}
                        {store.deliveredCount} delivered
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                      {formatCurrency(store.grossSales, store.currency)}
                    </span>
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
