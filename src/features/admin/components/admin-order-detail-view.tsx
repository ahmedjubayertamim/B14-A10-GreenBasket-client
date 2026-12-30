"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Clock3,
  MapPin,
  Package,
  Store,
  User,
} from "lucide-react";
import { toast } from "sonner";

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
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  ALLOWED_STORE_ORDER_TRANSITIONS,
  ORDER_STATUS_LABELS,
  OrderStatusBadge,
  STORE_ORDER_STATUS_LABELS,
  StoreOrderStatusBadge,
} from "@/features/orders/order-status";
import {
  useAdminCancelOrder,
  useAdminOrder,
  useAdminUpdateStoreOrderStatus,
} from "@/hooks/use-admin";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { StoreOrderStatus, StoreOrderSummaryView } from "@/types/domain";

function StoreOrderCard({
  orderId,
  currency,
  storeOrder,
}: {
  orderId: string;
  currency: string;
  storeOrder: StoreOrderSummaryView;
}) {
  const allowed = ALLOWED_STORE_ORDER_TRANSITIONS[storeOrder.status];
  const [nextStatus, setNextStatus] = useState<StoreOrderStatus>(
    allowed[0] ?? storeOrder.status
  );
  const effectiveNextStatus = allowed.includes(nextStatus)
    ? nextStatus
    : (allowed[0] ?? storeOrder.status);
  const [reason, setReason] = useState("");
  const updateStatus = useAdminUpdateStoreOrderStatus();

  const handleUpdate = () => {
    const trimmed = reason.trim();
    if (trimmed !== "" && trimmed.length < 3) {
      toast.error("Reason must be at least 3 characters if provided.");
      return;
    }

    if (!allowed.includes(effectiveNextStatus)) {
      toast.error("Selected status transition is not allowed.");
      return;
    }

    updateStatus.mutate(
      {
        orderId,
        storeId: storeOrder.storeId,
        status: effectiveNextStatus,
        reason: trimmed || undefined,
      },
      {
        onSuccess: () => {
          toast.success(
            `${storeOrder.storeName} updated to ${STORE_ORDER_STATUS_LABELS[effectiveNextStatus]}.`
          );
          setReason("");
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Failed to update status."
          );
        },
      }
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-base">
            <Store className="h-4 w-4 text-primary" aria-hidden="true" />
            {storeOrder.storeName}
          </CardTitle>
          <CardDescription>
            Store subtotal: {formatCurrency(storeOrder.subtotal, currency)}
          </CardDescription>
        </div>
        <StoreOrderStatusBadge status={storeOrder.status} />
      </CardHeader>

      <CardContent className="space-y-5 p-5">
        <ul className="divide-y divide-border rounded-lg border border-border">
          {storeOrder.items.map((item) => (
            <li
              key={`${item.productId}-${item.sku}`}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-foreground">
                  {item.productName}
                </p>
                <p className="text-xs text-muted-foreground">
                  SKU: {item.sku} • {item.quantity} ×{" "}
                  {formatCurrency(item.unitPrice, currency)} / {item.unit}
                </p>
              </div>
              <span className="font-semibold tabular-nums text-foreground">
                {formatCurrency(item.lineTotal, currency)}
              </span>
            </li>
          ))}
        </ul>

        {allowed.length > 0 && (
          <div className="grid gap-3 rounded-lg border border-border bg-muted/30 p-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor={`status-${storeOrder.storeId}`}>
                Next Status
              </Label>
              <Select
                id={`status-${storeOrder.storeId}`}
                value={effectiveNextStatus}
                onChange={(e) =>
                  setNextStatus(e.target.value as StoreOrderStatus)
                }
              >
                {allowed.map((opt) => (
                  <option key={opt} value={opt}>
                    {STORE_ORDER_STATUS_LABELS[opt]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor={`reason-${storeOrder.storeId}`}>
                Reason (optional)
              </Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Textarea
                  id={`reason-${storeOrder.storeId}`}
                  rows={1}
                  placeholder="Optional note (3–250 chars)"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
                <Button
                  type="button"
                  size="sm"
                  disabled={updateStatus.isPending}
                  onClick={handleUpdate}
                  className="shrink-0"
                >
                  {updateStatus.isPending ? "Updating..." : "Update"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {storeOrder.statusHistory.length > 0 && (
          <div className="space-y-2">
            <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
              Status History
            </p>
            <ol className="space-y-2 border-l border-border pl-4 text-xs">
              {[...storeOrder.statusHistory].reverse().map((entry, idx) => (
                <li key={`${entry.changedAt}-${idx}`} className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <StoreOrderStatusBadge status={entry.status} />
                    <span className="text-muted-foreground">
                      {formatDateTime(entry.changedAt)}
                    </span>
                    <span className="capitalize text-muted-foreground">
                      by {entry.changedByRole.replaceAll("_", " ")}
                    </span>
                  </div>
                  {entry.reason && (
                    <p className="text-foreground">Reason: {entry.reason}</p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface AdminOrderDetailViewProps {
  orderId: string;
}

export function AdminOrderDetailView({ orderId }: AdminOrderDetailViewProps) {
  const [cancelReason, setCancelReason] = useState("");
  const orderQuery = useAdminOrder(orderId, true);
  const cancelOrder = useAdminCancelOrder();

  const order = orderQuery.data?.data;

  const canCancel = Boolean(
    order &&
      order.storeOrders.some((entry) =>
        ALLOWED_STORE_ORDER_TRANSITIONS[entry.status].includes("cancelled")
      )
  );

  const handleCancelOrder = () => {
    if (!order) return;
    const trimmed = cancelReason.trim();
    if (trimmed !== "" && trimmed.length < 3) {
      toast.error("Cancellation reason must be at least 3 characters.");
      return;
    }

    if (
      !window.confirm(
        `Cancel order ${order.orderNumber} across all cancellable stores?`
      )
    ) {
      return;
    }

    cancelOrder.mutate(
      { orderId: order.id, reason: trimmed || undefined },
      {
        onSuccess: () => {
          toast.success("Order cancelled.");
          setCancelReason("");
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Failed to cancel order."
          );
        },
      }
    );
  };

  if (orderQuery.isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  if (orderQuery.isError || !order) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/orders"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to orders
        </Link>
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Order not found"
          description={
            orderQuery.error instanceof Error
              ? orderQuery.error.message
              : "Could not load order details."
          }
          actions={
            <Button variant="outline" onClick={() => void orderQuery.refetch()}>
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  const address = order.deliveryAddress;

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Link
          href="/admin/orders"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to orders
        </Link>

        <PageHeader
          title={`Order ${order.orderNumber}`}
          description={`Placed ${formatDateTime(order.createdAt)}`}
          badge={
            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={order.status} />
              <Badge variant="outline" className="capitalize">
                Payment: {order.paymentStatus}
              </Badge>
            </div>
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {order.storeOrders.map((storeOrder) => (
            <StoreOrderCard
              key={storeOrder.storeOrderId}
              orderId={order.id}
              currency={order.currency}
              storeOrder={storeOrder}
            />
          ))}

          {order.notes && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Order Notes</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-foreground">
                {order.notes}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="h-4 w-4 text-primary" aria-hidden="true" />
                Order Totals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-5 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(order.subtotal, order.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery fee</span>
                <span>{formatCurrency(order.deliveryFee, order.currency)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
                <span>Total</span>
                <span>{formatCurrency(order.totalAmount, order.currency)}</span>
              </div>
              <p className="pt-1 text-xs text-muted-foreground">
                Status: {ORDER_STATUS_LABELS[order.status]}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4 text-primary" aria-hidden="true" />
                Customer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 p-5 text-sm">
              <Link
                href={`/admin/customers/${encodeURIComponent(order.customer.id)}`}
                className="font-medium text-primary hover:underline"
              >
                {order.customer.name}
              </Link>
              <p className="text-muted-foreground">{order.customer.email}</p>
              {order.customer.phone && (
                <p className="text-muted-foreground">{order.customer.phone}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 p-5 text-sm">
              <p className="font-medium text-foreground">
                {address.recipientName} ({address.label})
              </p>
              <p className="text-muted-foreground">{address.phone}</p>
              <p className="text-foreground">
                {address.street}
                <br />
                {[address.city, address.state, address.postalCode]
                  .filter(Boolean)
                  .join(", ")}
                <br />
                {address.country}
              </p>
            </CardContent>
          </Card>

          {canCancel && (
            <Card>
              <CardHeader className="border-b border-border px-5 py-4">
                <CardTitle className="text-base text-destructive">
                  Cancel Order
                </CardTitle>
                <CardDescription>
                  PATCH /api/orders/:id/cancel
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 p-5">
                <Textarea
                  rows={2}
                  placeholder="Optional cancellation reason (3–250 chars)"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
                <Button
                  type="button"
                  variant="destructive"
                  className="w-full"
                  disabled={cancelOrder.isPending}
                  onClick={handleCancelOrder}
                >
                  {cancelOrder.isPending ? "Cancelling..." : "Cancel order"}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
