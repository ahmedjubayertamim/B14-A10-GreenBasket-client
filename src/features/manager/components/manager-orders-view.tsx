"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Package,
  PackageSearch,
  Search,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { StatusCard } from "@/components/common/status-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  STORE_ORDER_STATUS_OPTIONS,
  StoreOrderStatusBadge,
} from "@/features/orders/order-status";
import { useStoreOrders, useUpdateStoreOrderStatus } from "@/hooks/use-orders";
import { useStoreManagerProfile } from "@/hooks/use-store-manager";
import { formatCurrency, formatDate } from "@/lib/format";
import type { StoreOrderStatus } from "@/types/domain";

const PAGE_SIZE = 10;

export function ManagerOrdersView() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"" | StoreOrderStatus>("");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const {
    data: managerRes,
    isPending: isManagerPending,
    isError: isManagerError,
    error: managerError,
    refetch: refetchManager,
  } = useStoreManagerProfile(true);

  const storeId = managerRes?.data?.storeId ?? "";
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

  const {
    data: ordersRes,
    isPending: isOrdersPending,
    isError: isOrdersError,
    error: ordersError,
    refetch: refetchOrders,
  } = useStoreOrders(
    {
      page,
      limit: PAGE_SIZE,
      status: status || undefined,
      search: appliedSearch || undefined,
    },
    Boolean(storeId)
  );

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatus("");
    setPage(1);
  };

  if (isManagerPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-72 w-full rounded-lg" />
      </div>
    );
  }

  if (isManagerError) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Store Orders"
          description="Manage orders placed for your assigned store."
        />
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load manager profile"
          description={
            managerError instanceof Error
              ? managerError.message
              : "Please try again."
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
          title="Store Orders"
          description="Manage orders placed for your assigned store."
        />
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="No store assigned"
          description="Contact an administrator to assign a store before managing orders."
        />
      </div>
    );
  }

  const orders = ordersRes?.data ?? [];
  const pagination = ordersRes?.pagination;
  const totalCount = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Branch Orders"
        description="Orders received for your assigned branch only. You cannot view other branches or platform-wide totals."
        badge={
          <Badge variant="outline">
            {totalCount} {totalCount === 1 ? "branch order" : "branch orders"}
          </Badge>
        }
      />

      <Card>
        <CardContent className="p-4 sm:p-5">
          <form
            onSubmit={handleSearchSubmit}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="manager-order-search">
                Search by order number or customer name
              </Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="manager-order-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="e.g. GB-20261230-..."
                  className="pl-9"
                  maxLength={100}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="manager-order-status">Status</Label>
              <Select
                id="manager-order-status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as "" | StoreOrderStatus);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                {STORE_ORDER_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-3">
              <Button type="submit" size="sm">
                Apply filters
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
              >
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {isOrdersPending ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      ) : isOrdersError ? (
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load store orders"
          description={
            ordersError instanceof Error
              ? ordersError.message
              : "Please try again."
          }
          actions={
            <Button variant="outline" onClick={() => void refetchOrders()}>
              Try again
            </Button>
          }
        />
      ) : orders.length === 0 ? (
        <StatusCard
          title={
            appliedSearch || status
              ? "No matching orders"
              : "No store orders yet"
          }
          description={
            appliedSearch || status
              ? "Try clearing your search or selecting a different status."
              : "When customers order products from your store, they will appear here."
          }
          icon={
            appliedSearch || status ? (
              <PackageSearch className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Package className="h-5 w-5" aria-hidden="true" />
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.orderId}>
              <CardHeader className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-base tabular-nums">
                      {order.orderNumber}
                    </CardTitle>
                    <StoreOrderStatusBadge status={order.status} />
                  </div>
                  <p className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDate(order.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5" aria-hidden="true" />
                      {order.customer.name}
                    </span>
                    <span>
                      {order.items.length}{" "}
                      {order.items.length === 1 ? "item" : "items"}
                    </span>
                    <span className="capitalize">
                      Payment: {order.paymentStatus}
                    </span>
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Store Subtotal
                  </p>
                  <p className="text-lg font-semibold tabular-nums text-foreground">
                    {formatCurrency(order.subtotal, order.currency)}
                  </p>
                </div>
              </CardHeader>

              <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">
                  Deliver to:{" "}
                  <span className="font-medium text-foreground">
                    {order.deliveryAddress.recipientName}
                  </span>{" "}
                  — {order.deliveryAddress.city}, {order.deliveryAddress.country}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {order.status === "pending" ? (
                    <Button
                      size="sm"
                      disabled={updateOrderStatus.isPending}
                      onClick={() =>
                        handleConfirmOrder(order.orderId, order.orderNumber)
                      }
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Confirm Order
                    </Button>
                  ) : null}
                  <Link
                    href={`/manager/orders/${encodeURIComponent(order.orderId)}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    View &amp; update
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            ariaLabel="Store orders pagination"
          />
        </div>
      )}
    </div>
  );
}
