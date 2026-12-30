"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Package,
  Search,
  User,
} from "lucide-react";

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
  ORDER_STATUS_OPTIONS,
  OrderStatusBadge,
  StoreOrderStatusBadge,
} from "@/features/orders/order-status";
import { useAdminOrders, useAdminStores } from "@/hooks/use-admin";
import { formatCurrency, formatDate } from "@/lib/format";
import type { OrderStatus } from "@/types/domain";

const PAGE_SIZE = 10;

export function AdminOrdersView() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"" | OrderStatus>("");
  const [storeId, setStoreId] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const ordersQuery = useAdminOrders({
    page,
    limit: PAGE_SIZE,
    status: status || undefined,
    storeId: storeId || undefined,
    search: appliedSearch || undefined,
  });

  const storesQuery = useAdminStores({ page: 1, limit: 100 });

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatus("");
    setStoreId("");
    setPage(1);
  };

  const orders = ordersQuery.data?.data ?? [];
  const pagination = ordersQuery.data?.pagination;
  const totalCount = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Multi-Store Orders"
        description="Oversee all customer orders, store splits, statuses, and cancellations."
        badge={
          <Badge variant="outline">
            {totalCount} {totalCount === 1 ? "order" : "orders"}
          </Badge>
        }
      />

      <Card>
        <CardContent className="p-4 sm:p-5">
          <form
            onSubmit={handleSearch}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="admin-order-search">Search orders</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="admin-order-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Order number or customer name..."
                  className="pl-9"
                  maxLength={100}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-order-status">Status</Label>
              <Select
                id="admin-order-status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as "" | OrderStatus);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                {ORDER_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-order-store">Store</Label>
              <Select
                id="admin-order-store"
                value={storeId}
                onChange={(e) => {
                  setStoreId(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All stores</option>
                {(storesQuery.data?.data ?? []).map((store) => (
                  <option key={store._id} value={store._id}>
                    {store.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-4">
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

      {ordersQuery.isPending ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-36 w-full rounded-lg" />
          ))}
        </div>
      ) : ordersQuery.isError ? (
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load orders"
          description={
            ordersQuery.error instanceof Error
              ? ordersQuery.error.message
              : "Please try again."
          }
          actions={
            <Button
              variant="outline"
              onClick={() => void ordersQuery.refetch()}
            >
              Try again
            </Button>
          }
        />
      ) : orders.length === 0 ? (
        <StatusCard
          icon={<Package className="h-5 w-5" aria-hidden="true" />}
          title={
            appliedSearch || status || storeId
              ? "No matching orders"
              : "No orders yet"
          }
          description={
            appliedSearch || status || storeId
              ? "Try adjusting your search or filters."
              : "Customer orders will appear here."
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardHeader className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-base tabular-nums">
                      {order.orderNumber}
                    </CardTitle>
                    <OrderStatusBadge status={order.status} />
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
                    <span className="capitalize">
                      Payment: {order.paymentStatus}
                    </span>
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Total
                  </p>
                  <p className="text-lg font-semibold tabular-nums text-foreground">
                    {formatCurrency(order.totalAmount, order.currency)}
                  </p>
                </div>
              </CardHeader>

              <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
                <ul className="flex flex-wrap gap-2">
                  {order.storeOrders.map((so) => (
                    <li
                      key={so.storeOrderId}
                      className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-xs"
                    >
                      <span className="font-medium text-foreground">
                        {so.storeName}
                      </span>
                      <StoreOrderStatusBadge status={so.status} />
                      <span className="tabular-nums text-muted-foreground">
                        {formatCurrency(so.subtotal, order.currency)}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/admin/orders/${encodeURIComponent(order.id)}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Manage
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          ))}

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            ariaLabel="Admin orders pagination"
          />
        </div>
      )}
    </div>
  );
}
