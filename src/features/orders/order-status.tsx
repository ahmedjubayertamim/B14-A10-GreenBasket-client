import { Badge, type BadgeProps } from "@/components/ui/badge";
import type {
  OrderStatus,
  PaymentStatus,
  StoreOrderStatus,
} from "@/types/domain";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  partially_cancelled: "Partially cancelled",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STORE_ORDER_STATUS_LABELS: Record<StoreOrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const ORDER_STATUS_OPTIONS: ReadonlyArray<{
  value: OrderStatus;
  label: string;
}> = (Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((value) => ({
  value,
  label: ORDER_STATUS_LABELS[value],
}));

export const STORE_ORDER_STATUS_OPTIONS: ReadonlyArray<{
  value: StoreOrderStatus;
  label: string;
}> = (Object.keys(STORE_ORDER_STATUS_LABELS) as StoreOrderStatus[]).map(
  (value) => ({
    value,
    label: STORE_ORDER_STATUS_LABELS[value],
  })
);

/**
 * Mirrors ALLOWED_STORE_ORDER_TRANSITIONS in server/src/modules/orders/order.service.ts.
 */
export const ALLOWED_STORE_ORDER_TRANSITIONS: Readonly<
  Record<StoreOrderStatus, ReadonlyArray<StoreOrderStatus>>
> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

export type StatusBadgeVariant = NonNullable<BadgeProps["variant"]>;

export function getStatusBadgeVariant(
  status: OrderStatus | StoreOrderStatus
): StatusBadgeVariant {
  switch (status) {
    case "confirmed":
    case "preparing":
    case "out_for_delivery":
    case "delivered":
      return "soft";
    case "cancelled":
    case "partially_cancelled":
      return "destructive";
    case "pending":
      return "warning";
    default:
      return "secondary";
  }
}

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <Badge variant={getStatusBadgeVariant(status)} className={className}>
      {ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}

export function StoreOrderStatusBadge({
  status,
  className,
}: {
  status: StoreOrderStatus;
  className?: string;
}) {
  return (
    <Badge variant={getStatusBadgeVariant(status)} className={className}>
      {STORE_ORDER_STATUS_LABELS[status]}
    </Badge>
  );
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  const variant: StatusBadgeVariant =
    status === "paid"
      ? "soft"
      : status === "failed"
        ? "destructive"
        : status === "pending"
          ? "warning"
          : "secondary";

  return (
    <Badge variant={variant} className={className}>
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}
