"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowLeft,
  Clock3,
  MapPin,
  Package,
  Phone,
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
  updateOrderStatusFormSchema,
  type UpdateOrderStatusFormValues,
} from "@/features/manager/manager.schema";
import {
  ALLOWED_STORE_ORDER_TRANSITIONS,
  STORE_ORDER_STATUS_LABELS,
  StoreOrderStatusBadge,
} from "@/features/orders/order-status";
import { useStoreOrder, useUpdateStoreOrderStatus } from "@/hooks/use-orders";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { StoreOrderStatus } from "@/types/domain";

interface ManagerOrderDetailViewProps {
  orderId: string;
}

export function ManagerOrderDetailView({
  orderId,
}: ManagerOrderDetailViewProps) {
  const {
    data: orderRes,
    isPending,
    isError,
    error,
    refetch,
  } = useStoreOrder(orderId, true);

  const order = orderRes?.data;
  const updateStatus = useUpdateStoreOrderStatus();

  const allowedTransitions: ReadonlyArray<StoreOrderStatus> = order
    ? ALLOWED_STORE_ORDER_TRANSITIONS[order.status]
    : [];

  const form = useForm<UpdateOrderStatusFormValues>({
    resolver: zodResolver(updateOrderStatusFormSchema),
    defaultValues: {
      status: "confirmed",
      reason: "",
    },
  });

  useEffect(() => {
    if (allowedTransitions.length > 0) {
      form.reset({
        status: allowedTransitions[0],
        reason: "",
      });
    }
  }, [order?.status, form]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmit = (values: UpdateOrderStatusFormValues) => {
    if (!order) return;
    if (!allowedTransitions.includes(values.status)) {
      toast.error("Selected status transition is not allowed.");
      return;
    }

    updateStatus.mutate(
      {
        orderId: order.orderId,
        status: values.status,
        reason: values.reason,
      },
      {
        onSuccess: () => {
          toast.success(
            `Order status updated to ${STORE_ORDER_STATUS_LABELS[values.status]}.`
          );
          form.setValue("reason", "");
        },
        onError: (err) => {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to update order status."
          );
        },
      }
    );
  };

  if (isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-9 w-64" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-72 w-full rounded-lg lg:col-span-2" />
          <Skeleton className="h-72 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="space-y-6">
        <Link
          href="/manager/orders"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to orders
        </Link>
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Order not found"
          description={
            error instanceof Error
              ? error.message
              : "This order could not be found or does not belong to your store."
          }
          actions={
            <Button variant="outline" onClick={() => void refetch()}>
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
          href="/manager/orders"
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
              <StoreOrderStatusBadge status={order.status} />
              <Badge variant="outline" className="capitalize">
                Payment: {order.paymentStatus}
              </Badge>
            </div>
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column: items + history */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="h-4 w-4 text-primary" aria-hidden="true" />
                Order Items ({order.items.length})
              </CardTitle>
              <CardDescription>
                Items fulfilled by {order.storeName}.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-y divide-border">
                {order.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.sku}`}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package
                            className="h-4 w-4 text-muted-foreground"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {item.productName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          SKU: {item.sku} • {item.quantity} ×{" "}
                          {formatCurrency(item.unitPrice, order.currency)} /{" "}
                          {item.unit}
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold tabular-nums text-foreground sm:text-right">
                      {formatCurrency(item.lineTotal, order.currency)}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between border-t border-border bg-muted/30 px-5 py-3 text-sm">
                <span className="font-medium text-muted-foreground">
                  Store Subtotal
                </span>
                <span className="text-base font-bold tabular-nums text-foreground">
                  {formatCurrency(order.subtotal, order.currency)}
                </span>
              </div>
            </CardContent>
          </Card>

          {order.notes && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Customer Notes</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-foreground">
                {order.notes}
              </CardContent>
            </Card>
          )}

          {/* Status history timeline */}
          <Card>
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock3 className="h-4 w-4 text-primary" aria-hidden="true" />
                Status History
              </CardTitle>
              <CardDescription>
                Chronological audit log for this store order.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              {order.statusHistory.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No status transitions recorded yet.
                </p>
              ) : (
                <ol className="space-y-4 border-l border-border pl-4">
                  {[...order.statusHistory].reverse().map((entry, idx) => (
                    <li
                      key={`${entry.changedAt}-${entry.status}-${idx}`}
                      className="relative space-y-1"
                    >
                      <span
                        className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <StoreOrderStatusBadge status={entry.status} />
                        <span className="text-xs text-muted-foreground">
                          {formatDateTime(entry.changedAt)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Updated by{" "}
                        <span className="font-medium capitalize text-foreground">
                          {entry.changedByRole.replaceAll("_", " ")}
                        </span>
                      </p>
                      {entry.reason && (
                        <p className="text-xs text-foreground">
                          Reason: {entry.reason}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar: status update + customer + delivery */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="text-base">Update Status</CardTitle>
              <CardDescription>
                Follow the allowed order lifecycle transitions.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              {allowedTransitions.length === 0 ? (
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground">
                    This order is in a terminal state (
                    <strong className="text-foreground">
                      {STORE_ORDER_STATUS_LABELS[order.status]}
                    </strong>
                    ) and cannot be transitioned further.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="next-status">Next Status</Label>
                    <Select id="next-status" {...form.register("status")}>
                      {allowedTransitions.map((next) => (
                        <option key={next} value={next}>
                          {STORE_ORDER_STATUS_LABELS[next]}
                        </option>
                      ))}
                    </Select>
                    {form.formState.errors.status && (
                      <p className="text-xs text-destructive">
                        {form.formState.errors.status.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="status-reason">Reason (optional)</Label>
                    <Textarea
                      id="status-reason"
                      rows={3}
                      placeholder="Add an optional note (3–250 characters)"
                      {...form.register("reason")}
                    />
                    {form.formState.errors.reason && (
                      <p className="text-xs text-destructive">
                        {form.formState.errors.reason.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={updateStatus.isPending}
                  >
                    {updateStatus.isPending
                      ? "Updating status..."
                      : "Update order status"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4 text-primary" aria-hidden="true" />
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 p-5 text-sm">
              <p className="font-medium text-foreground">
                {order.customer.name}
              </p>
              {order.customer.phone && (
                <p className="flex items-center gap-1.5 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {order.customer.phone}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Customer email is withheld from store managers by backend privacy
                policy.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 p-5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-foreground">
                  {address.recipientName}
                </span>
                <Badge variant="outline">{address.label}</Badge>
              </div>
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
        </div>
      </div>
    </div>
  );
}
