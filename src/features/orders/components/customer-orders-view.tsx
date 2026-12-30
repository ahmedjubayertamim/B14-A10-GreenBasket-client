"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Package,
  PackageSearch,
  Search,
  Store as StoreIcon,
} from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { StatusCard } from "@/components/common/status-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useCustomerOrders } from "@/hooks/use-orders";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  ORDER_STATUS_OPTIONS,
  OrderStatusBadge,
  StoreOrderStatusBadge,
} from "@/features/orders/order-status";
import type { OrderStatus, OrderView } from "@/types/domain";

const PAGE_SIZE = 10;
const MAX_SEARCH_LENGTH = 100;

function OrderCard({ order }: { order: OrderView }) {
  const itemCount = order.storeOrders.reduce(
    (sum, storeOrder) => sum + storeOrder.items.length,
    0
  );

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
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
            <span>{itemCount} {itemCount === 1 ? "item" : "items"}</span>
            <span>Payment: {order.paymentStatus}</span>
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Total
          </p>
          <p className="text-lg font-semibold tabular-nums text-foreground">
            {formatCurrency(order.totalAmount, order.currency)}
          </p>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <StoreIcon className="h-3.5 w-3.5" aria-hidden="true" />
            {order.storeOrders.length}{" "}
            {order.storeOrders.length === 1 ? "store" : "stores"}
          </p>
          <ul className="flex flex-wrap gap-2">
            {order.storeOrders.map((storeOrder) => (
              <li
                key={storeOrder.storeOrderId}
                className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-xs"
              >
                <span className="font-medium text-foreground">
                  {storeOrder.storeName}
                </span>
                <StoreOrderStatusBadge status={storeOrder.status} />
                <span className="tabular-nums text-muted-foreground">
                  {formatCurrency(storeOrder.subtotal, order.currency)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <Link
          href={`/account/orders/${encodeURIComponent(order.id)}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          View details
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardContent>
    </Card>
  );
}

export function CustomerOrdersSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading order history">
      {[1, 2, 3].map((item) => (
        <Skeleton key={item} className="h-40 w-full rounded-lg" />
      ))}
    </div>
  );
}

export function CustomerOrdersView() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const query = {
    page,
    limit: PAGE_SIZE,
    ...(status ? { status } : {}),
    ...(search ? { search } : {}),
  };

  const { data, isPending, isError, error, refetch } = useCustomerOrders(query);
  const orders = data?.data ?? [];
  const pagination = data?.pagination;
  const hasFilters = Boolean(status || search);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  const clearFilters = () => {
    setStatus("");
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Order History"
        description="Review your past and active GreenBasket orders."
        badge={
          pagination ? (
            <Badge variant="soft">{pagination.total} total</Badge>
          ) : undefined
        }
      />

      <Card>
        <CardContent className="px-5 py-4">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="space-y-1.5 sm:w-52">
              <Label htmlFor="orders-status">Status</Label>
              <Select
                id="orders-status"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as OrderStatus | "");
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                {ORDER_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex-1 space-y-1.5">
              <Label htmlFor="orders-search">Order number</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="orders-search"
                    type="search"
                    maxLength={MAX_SEARCH_LENGTH}
                    placeholder="GB-20260101-..."
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                    className="pl-9"
                  />
                </div>
                <Button type="submit" variant="outline">
                  Search
                </Button>
              </div>
            </div>

            {hasFilters ? (
              <Button
                type="button"
                variant="ghost"
                onClick={clearFilters}
                className="sm:mb-0"
              >
                Clear filters
              </Button>
            ) : null}
          </form>
        </CardContent>
      </Card>

      {isPending ? (
        <CustomerOrdersSkeleton />
      ) : isError ? (
        <StatusCard
          icon={<Package className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load your orders"
          description={
            error instanceof Error && error.message
              ? error.message
              : "We could not load your order history right now."
          }
          actions={
            <Button size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          }
        />
      ) : orders.length === 0 ? (
        <StatusCard
          icon={<PackageSearch className="h-5 w-5" aria-hidden="true" />}
          title={hasFilters ? "No matching orders" : "No orders yet"}
          description={
            hasFilters
              ? "No orders match the selected status or order number."
              : "Once you place an order, it will appear here with full status and store details."
          }
          actions={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Link href="/stores" className={buttonVariants({ size: "sm" })}>
                Browse stores
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
          <Pagination
            page={pagination?.page ?? page}
            totalPages={pagination?.totalPages ?? 1}
            onPageChange={setPage}
            ariaLabel="Order history pagination"
          />
        </div>
      )}
    </div>
  );
}
