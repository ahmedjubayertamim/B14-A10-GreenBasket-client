"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  ShoppingBag,
  User,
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
import { useCustomerProfile } from "@/hooks/use-customer";
import { useCustomerOrders } from "@/hooks/use-orders";
import { formatCurrency, formatDate, sumDecimalStrings } from "@/lib/format";
import { OrderStatusBadge } from "@/features/orders/order-status";
import type { CustomerAddress, OrderStatus } from "@/types/domain";

const STATS_ORDER_LIMIT = 100;
const RECENT_ORDER_COUNT = 5;
const COMPLETED_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "delivered",
  "cancelled",
  "partially_cancelled",
]);
const CANCELLED_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "cancelled",
  "partially_cancelled",
]);

function formatAddressLines(address: CustomerAddress): string {
  return [address.street, address.city, address.state, address.postalCode, address.country]
    .filter(Boolean)
    .join(", ");
}

export function CustomerDashboardSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading account dashboard">
      <Skeleton className="h-8 w-56" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <Skeleton key={item} className="h-28 w-full rounded-lg" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
        <div className="space-y-6">
          <Skeleton className="h-56 w-full rounded-lg" />
          <Skeleton className="h-44 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function CustomerDashboardView() {
  const {
    data: profileData,
    isPending: isProfilePending,
    isError: isProfileError,
    error: profileError,
    refetch: refetchProfile,
  } = useCustomerProfile(true);

  const {
    data: ordersData,
    isPending: isOrdersPending,
    isError: isOrdersError,
    error: ordersError,
    refetch: refetchOrders,
  } = useCustomerOrders({ page: 1, limit: STATS_ORDER_LIMIT });

  if (isProfilePending || isOrdersPending) {
    return <CustomerDashboardSkeleton />;
  }

  const profile = profileData?.data;
  const orders = ordersData?.data ?? [];
  const totalOrders = ordersData?.pagination?.total ?? 0;
  const currency = orders[0]?.currency ?? "BDT";

  // Statistics below are derived exclusively from real GET /api/orders/me responses.
  const activeOrders = orders.filter(
    (order) => !COMPLETED_STATUSES.has(order.status)
  ).length;
  const deliveredOrders = orders.filter(
    (order) => order.status === "delivered"
  ).length;
  const cancelledOrders = orders.filter((order) =>
    CANCELLED_STATUSES.has(order.status)
  ).length;
  const totalSpent = sumDecimalStrings(
    orders
      .filter((order) => !CANCELLED_STATUSES.has(order.status))
      .map((order) => order.totalAmount)
  );
  const recentOrders = orders.slice(0, RECENT_ORDER_COUNT);
  const defaultAddress =
    profile?.addresses.find((entry) => entry.id === profile.defaultAddressId) ??
    profile?.addresses.find((entry) => entry.isDefault) ??
    profile?.addresses[0] ??
    null;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Account Overview"
        description="Your GreenBasket profile, addresses, and order activity at a glance."
        badge={
          profile ? (
            <Badge variant={profile.status === "active" ? "soft" : "destructive"}>
              {profile.status === "active" ? "Active account" : "Suspended"}
            </Badge>
          ) : undefined
        }
      />

      {isProfileError ? (
        <StatusCard
          title="Unable to load your profile"
          description={
            profileError instanceof Error && profileError.message
              ? profileError.message
              : "We could not load your customer profile right now."
          }
          actions={
            <Button size="sm" onClick={() => void refetchProfile()}>
              Try again
            </Button>
          }
        />
      ) : null}

      {isOrdersError ? (
        <StatusCard
          title="Unable to load order statistics"
          description={
            ordersError instanceof Error && ordersError.message
              ? ordersError.message
              : "We could not load your orders right now."
          }
          actions={
            <Button size="sm" onClick={() => void refetchOrders()}>
              Try again
            </Button>
          }
        />
      ) : null}

      {!isProfileError && !isOrdersError ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="flex items-start justify-between gap-3 p-5">
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Total orders
                  </p>
                  <p className="text-2xl font-semibold tabular-nums text-foreground">
                    {totalOrders}
                  </p>
                </div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary-soft text-primary">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                </span>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-start justify-between gap-3 p-5">
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    In progress
                  </p>
                  <p className="text-2xl font-semibold tabular-nums text-foreground">
                    {activeOrders}
                  </p>
                </div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-warning-soft text-warning">
                  <Clock3 className="h-4 w-4" aria-hidden="true" />
                </span>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-start justify-between gap-3 p-5">
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Delivered
                  </p>
                  <p className="text-2xl font-semibold tabular-nums text-foreground">
                    {deliveredOrders}
                  </p>
                </div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary-soft text-primary">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                </span>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-start justify-between gap-3 p-5">
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Total spent
                  </p>
                  <p className="text-2xl font-semibold tabular-nums text-foreground">
                    {formatCurrency(totalSpent, currency)}
                  </p>
                </div>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
                  <Wallet className="h-4 w-4" aria-hidden="true" />
                </span>
              </CardContent>
            </Card>
          </div>

          <p className="text-xs text-muted-foreground">
            Statistics reflect your {orders.length} most recent orders
            {totalOrders > orders.length
              ? ` out of ${totalOrders} total`
              : ""}
            {cancelledOrders > 0
              ? ` · ${cancelledOrders} cancelled or partially cancelled`
              : ""}
            .
          </p>

          <div className="grid items-start gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Package className="h-4 w-4 text-primary" aria-hidden="true" />
                      Recent orders
                    </CardTitle>
                    <CardDescription>
                      Your latest orders and their current statuses.
                    </CardDescription>
                  </div>
                  <Link
                    href="/account/orders"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    View all orders
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </CardHeader>
                <CardContent className="px-5 py-4">
                  {recentOrders.length === 0 ? (
                    <div className="space-y-3 py-4 text-center">
                      <p className="text-sm text-muted-foreground">
                        You have not placed any orders yet.
                      </p>
                      <Link
                        href="/stores"
                        className={buttonVariants({ size: "sm" })}
                      >
                        Browse stores
                      </Link>
                    </div>
                  ) : (
                    <ul className="divide-y divide-border">
                      {recentOrders.map((order) => (
                        <li
                          key={order.id}
                          className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/account/orders/${encodeURIComponent(order.id)}`}
                                className="text-sm font-semibold tabular-nums text-foreground hover:text-primary hover:underline underline-offset-4"
                              >
                                {order.orderNumber}
                              </Link>
                              <OrderStatusBadge status={order.status} />
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(order.createdAt)} ·{" "}
                              {order.storeOrders.length}{" "}
                              {order.storeOrders.length === 1 ? "store" : "stores"}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold tabular-nums text-foreground">
                              {formatCurrency(order.totalAmount, order.currency)}
                            </span>
                            <Link
                              href={`/account/orders/${encodeURIComponent(order.id)}`}
                              className="text-xs font-medium text-primary hover:underline underline-offset-4"
                            >
                              Details
                            </Link>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              {profile ? (
                <Card>
                  <CardHeader className="flex flex-row items-start justify-between gap-3 px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
                        <User className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <CardTitle className="truncate text-base">
                          {profile.name}
                        </CardTitle>
                        <CardDescription className="truncate text-xs">
                          {profile.email}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge
                      variant={
                        profile.status === "active" ? "soft" : "destructive"
                      }
                    >
                      {profile.status === "active" ? "Active" : "Suspended"}
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-3 border-t border-border px-5 py-4 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-muted-foreground">Phone</span>
                      <span className="text-right text-foreground">
                        {profile.phone ?? "Not provided"}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-muted-foreground">Member since</span>
                      <span className="text-right text-foreground">
                        {formatDate(profile.createdAt)}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-muted-foreground">Addresses</span>
                      <span className="text-right text-foreground">
                        {profile.addresses.length}
                      </span>
                    </div>
                    <Link
                      href="/account/profile"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      View & edit profile
                    </Link>
                  </CardContent>
                </Card>
              ) : null}

              <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                    Saved addresses
                  </CardTitle>
                  <Link
                    href="/account/addresses"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Manage
                  </Link>
                </CardHeader>
                <CardContent className="px-5 pb-5">
                  {!defaultAddress ? (
                    <p className="text-sm text-muted-foreground">
                      No saved addresses yet. Add one to enable checkout.
                    </p>
                  ) : (
                    <div className="space-y-3 text-sm">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-foreground">
                            {defaultAddress.label}
                          </span>
                          <Badge variant="soft">Default</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatAddressLines(defaultAddress)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {defaultAddress.recipientName} · {defaultAddress.phone}
                        </p>
                      </div>
                      {profile && profile.addresses.length > 1 ? (
                        <p className="text-xs text-muted-foreground">
                          + {profile.addresses.length - 1} more saved{" "}
                          {profile.addresses.length - 1 === 1
                            ? "address"
                            : "addresses"}
                        </p>
                      ) : null}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="px-5 py-4">
                  <CardTitle className="text-base">Quick actions</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-2 px-5 pb-5">
                  <Link
                    href="/account/orders"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Order history
                  </Link>
                  <Link
                    href="/cart"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Open cart
                  </Link>
                  <Link
                    href="/checkout"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Checkout
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
