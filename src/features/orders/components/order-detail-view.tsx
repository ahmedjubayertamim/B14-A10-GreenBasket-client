"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  PackageSearch,
  Store as StoreIcon,
  XCircle,
} from "lucide-react";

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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api/client";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { cancelOrderReasonSchema } from "@/features/orders/order.schema";
import {
  OrderStatusBadge,
  StoreOrderStatusBadge,
} from "@/features/orders/order-status";
import { useCancelCustomerOrder, useCustomerOrder } from "@/hooks/use-orders";
import type {
  OrderDeliveryAddressSnapshot,
  OrderView,
} from "@/types/domain";

const MAX_CANCEL_REASON_LENGTH = 250;

function formatAddressLines(address: OrderDeliveryAddressSnapshot): string {
  return [address.street, address.city, address.state, address.postalCode, address.country]
    .filter(Boolean)
    .join(", ");
}

function OrderDetailsContent({
  order,
  onRefresh,
}: {
  order: OrderView;
  onRefresh: () => void;
}) {
  const currency = order.currency;
  const cancelOrder = useCancelCustomerOrder();

  const [showCancelForm, setShowCancelForm] = useState(false);
  const [reason, setReason] = useState("");
  const [cancelError, setCancelError] = useState<string | null>(null);

  // Backend only allows customer cancellation while every store order is pending.
  const canCancel =
    order.status === "pending" &&
    order.storeOrders.length > 0 &&
    order.storeOrders.every((storeOrder) => storeOrder.status === "pending");

  const handleCancelSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCancelError(null);

    const parsed = cancelOrderReasonSchema.safeParse(reason);
    if (!parsed.success) {
      setCancelError(
        parsed.error.issues[0]?.message ?? "Please check the cancellation reason."
      );
      return;
    }

    const trimmedReason = parsed.data;
    cancelOrder.mutate(
      {
        orderId: order.id,
        ...(trimmedReason ? { reason: trimmedReason } : {}),
      },
      {
        onSuccess: () => {
          setShowCancelForm(false);
          setReason("");
          toast.success("Order cancelled");
        },
        onError: (mutationError) => {
          const status =
            mutationError instanceof ApiError ? mutationError.status : undefined;
          const message =
            mutationError instanceof Error && mutationError.message
              ? mutationError.message
              : "We could not cancel this order. Please try again.";
          setCancelError(
            status === 409
              ? `${message} Refresh the page to see the latest status.`
              : message
          );
          toast.error("Unable to cancel order", { description: message });
        },
      }
    );
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to order history
        </Link>
        <span className="text-muted-foreground">·</span>
        <Link
          href="/account"
          className="text-sm font-medium text-primary hover:underline underline-offset-4"
        >
          Account overview
        </Link>
      </div>

      <Card className="border-primary/30 bg-primary-soft/40">
        <CardHeader className="space-y-3 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                {order.status === "cancelled" ? (
                  <XCircle className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                )}
              </span>
              <div className="space-y-1">
                <CardTitle className="text-xl">Order details</CardTitle>
                <CardDescription>
                  Placed on {formatDate(order.createdAt)}. Payment is not yet
                  integrated, so this order is {order.paymentStatus}.
                </CardDescription>
              </div>
            </div>
            <div className="space-y-1 sm:text-right">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Order number
              </p>
              <p className="text-base font-semibold tabular-nums text-foreground">
                {order.orderNumber}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <OrderStatusBadge status={order.status} />
            <Badge variant="outline">Payment: {order.paymentStatus}</Badge>
            <Badge variant="outline">
              {order.storeOrders.length}{" "}
              {order.storeOrders.length === 1 ? "store" : "stores"}
            </Badge>
            <span className="text-xs text-muted-foreground">
              Last updated {formatDateTime(order.updatedAt)}
            </span>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground">
              Store orders
            </h2>
            {order.storeOrders.map((storeOrder) => (
              <Card key={storeOrder.storeOrderId}>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <StoreIcon
                        className="h-4 w-4 text-primary"
                        aria-hidden="true"
                      />
                      <CardTitle className="text-base">
                        {storeOrder.storeName}
                      </CardTitle>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        Store order status:
                      </span>
                      <StoreOrderStatusBadge status={storeOrder.status} />
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Store subtotal:{" "}
                    <span className="font-semibold tabular-nums text-foreground">
                      {formatCurrency(storeOrder.subtotal, currency)}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5 px-5 py-4">
                  <ul className="divide-y divide-border">
                    {storeOrder.items.map((item) => (
                      <li
                        key={`${storeOrder.storeOrderId}:${item.productId}`}
                        className="flex items-center gap-4 py-3"
                      >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted/60">
                          {item.imageUrl ? (
                            // Product images come from arbitrary admin-configured external URLs.
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrl}
                              alt={item.productName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package
                              className="h-5 w-5 text-primary/60"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {item.productName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.sku} · {item.unit} · Qty {item.quantity} ×{" "}
                            {formatCurrency(item.unitPrice, currency)}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
                          {formatCurrency(item.lineTotal, currency)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="border-t border-border pt-4">
                    <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Status history
                    </h3>
                    <ol className="space-y-3">
                      {storeOrder.statusHistory.map((entry, index) => (
                        <li
                          key={`${entry.status}:${entry.changedAt}:${index}`}
                          className="flex flex-col gap-1 border-l-2 border-border pl-3 text-xs sm:flex-row sm:items-center sm:gap-3"
                        >
                          <StoreOrderStatusBadge status={entry.status} />
                          <span className="text-muted-foreground">
                            {formatDateTime(entry.changedAt)} ·{" "}
                            {entry.changedByRole}
                          </span>
                          {entry.reason ? (
                            <span className="text-foreground">
                              Reason: {entry.reason}
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ol>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="space-y-1 px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                Delivery address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 px-5 pb-5 text-sm">
              <p className="font-medium text-foreground">
                {order.deliveryAddress.label}
              </p>
              <p className="text-foreground">
                {order.deliveryAddress.recipientName}
              </p>
              <p className="text-muted-foreground">
                {formatAddressLines(order.deliveryAddress)}
              </p>
              <p className="text-muted-foreground">
                {order.deliveryAddress.phone}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="px-5 py-4">
              <CardTitle className="text-base">Order total</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 px-5 pb-5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums text-foreground">
                  {formatCurrency(order.subtotal, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Delivery fee</span>
                <span className="tabular-nums text-foreground">
                  {formatCurrency(order.deliveryFee, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 text-base">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-semibold tabular-nums text-foreground">
                  {formatCurrency(order.totalAmount, currency)}
                </span>
              </div>
              <p className="pt-1 text-xs text-muted-foreground">
                Payment status: {order.paymentStatus} (payment not yet integrated)
              </p>
            </CardContent>
          </Card>

          {canCancel ? (
            <Card className="border-destructive/30">
              <CardHeader className="space-y-1 px-5 py-4">
                <CardTitle className="text-base">Cancel order</CardTitle>
                <CardDescription>
                  You can cancel this order while every store order is still
                  pending. Once a store confirms it, cancellation is no longer
                  available.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 px-5 pb-5">
                {!showCancelForm ? (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setShowCancelForm(true);
                      setCancelError(null);
                    }}
                  >
                    Cancel order
                  </Button>
                ) : (
                  <form onSubmit={handleCancelSubmit} className="space-y-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="cancel-reason">
                        Reason (optional)
                      </Label>
                      <Textarea
                        id="cancel-reason"
                        value={reason}
                        onChange={(event) => {
                          setReason(
                            event.target.value.slice(0, MAX_CANCEL_REASON_LENGTH)
                          );
                          setCancelError(null);
                        }}
                        maxLength={MAX_CANCEL_REASON_LENGTH}
                        placeholder="Tell us why you are cancelling..."
                      />
                      <p className="text-right text-xs text-muted-foreground">
                        {reason.length}/{MAX_CANCEL_REASON_LENGTH}
                      </p>
                    </div>

                    {cancelError ? (
                      <p role="alert" className="text-xs text-destructive">
                        {cancelError}
                      </p>
                    ) : null}

                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="submit"
                        variant="destructive"
                        size="sm"
                        disabled={cancelOrder.isPending}
                      >
                        {cancelOrder.isPending
                          ? "Cancelling..."
                          : "Confirm cancellation"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={cancelOrder.isPending}
                        onClick={() => {
                          setShowCancelForm(false);
                          setCancelError(null);
                          setReason("");
                        }}
                      >
                        Keep order
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onRefresh}
                      >
                        Refresh status
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          ) : null}

          {order.notes ? (
            <Card>
              <CardHeader className="px-5 py-4">
                <CardTitle className="text-base">Order notes</CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5 text-sm text-muted-foreground">
                <p className="whitespace-pre-line">{order.notes}</p>
              </CardContent>
            </Card>
          ) : null}

          <div className="flex flex-col gap-2">
            <Link
              href="/account/orders"
              className={buttonVariants({ variant: "outline", size: "default" })}
            >
              View all orders
            </Link>
            <Link href="/stores" className={buttonVariants({ size: "default" })}>
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrderDetailSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading order details"
    >
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-36 w-full rounded-lg" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-48 w-full rounded-lg" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-lg" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function OrderDetailView({ orderId }: { orderId: string }) {
  const { data, isPending, isError, error, refetch } = useCustomerOrder(orderId);

  if (isPending) {
    return <OrderDetailSkeleton />;
  }

  if (isError) {
    const status = error instanceof ApiError ? error.status : undefined;
    const notFound = status === 404 || status === 400;

    return (
      <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-14 sm:px-6">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to order history
        </Link>
        <StatusCard
          icon={
            notFound ? (
              <PackageSearch className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Package className="h-5 w-5" aria-hidden="true" />
            )
          }
          title={notFound ? "Order not found" : "Unable to load order"}
          description={
            notFound
              ? "This order is not available in your account."
              : error instanceof Error && error.message
                ? error.message
                : "We could not load order details right now."
          }
          actions={
            notFound ? (
              <Link
                href="/account/orders"
                className={buttonVariants({ size: "sm" })}
              >
                View order history
              </Link>
            ) : (
              <Button size="sm" onClick={() => void refetch()}>
                Try again
              </Button>
            )
          }
        />
      </div>
    );
  }

  if (!data?.data) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-14 sm:px-6">
        <StatusCard
          icon={<PackageSearch className="h-5 w-5" aria-hidden="true" />}
          title="Order not found"
          description="This order is currently unavailable."
          actions={
            <Link
              href="/account/orders"
              className={buttonVariants({ size: "sm" })}
            >
              View order history
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <OrderDetailsContent order={data.data} onRefresh={() => void refetch()} />
  );
}
