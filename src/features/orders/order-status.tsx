import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { OrderStatus, StoreOrderStatus } from "@/types/domain";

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
