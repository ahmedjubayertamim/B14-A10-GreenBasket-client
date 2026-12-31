"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  RefreshCw,
  XCircle,
} from "lucide-react";

import { StatusCard } from "@/components/common/status-card";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PaymentStatusBadge } from "@/features/orders/order-status";
import { useCustomerOrder } from "@/hooks/use-orders";
import {
  useInitSslCommerzPayment,
  useOrderPayments,
} from "@/hooks/use-payments";
import { formatCurrency } from "@/lib/format";

export type PaymentResultKind = "success" | "failed" | "cancelled";

/**
 * Displays payment outcome strictly verified from backend APIs.
 * URL query parameters (`orderId`, `tran_id`) are used ONLY as lookup hints;
 * they are NEVER trusted as proof of payment.
 */
export function PaymentResultView({
  expectedKind,
}: {
  expectedKind: PaymentResultKind;
}) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId")?.trim() ?? "";

  const orderQuery = useCustomerOrder(orderId, Boolean(orderId));
  const paymentsQuery = useOrderPayments(orderId, Boolean(orderId));
  const initPayment = useInitSslCommerzPayment();

  const order = orderQuery.data?.data;
  const payments = paymentsQuery.data?.data ?? [];
  const latestPayment = payments[0] ?? null;

  const handleRetryPayment = () => {
    if (!order || initPayment.isPending) {
      return;
    }

    initPayment.mutate(
      { orderId: order.id },
      {
        onSuccess: (response) => {
          if (!response.data.gatewayUrl) {
            toast.error("Payment gateway URL was not returned");
            return;
          }
          window.location.assign(response.data.gatewayUrl);
        },
        onError: (error) => {
          toast.error("Unable to start payment", {
            description:
              error instanceof Error ? error.message : "Please try again.",
          });
        },
      }
    );
  };

  if (!orderId) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-14 sm:px-6">
        <StatusCard
          icon={<AlertCircle className="h-5 w-5" aria-hidden="true" />}
          title="Order reference missing"
          description="We could not verify a payment without an order ID. Check your order history to view the latest verified payment status."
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

  if (orderQuery.isPending || paymentsQuery.isPending) {
    return (
      <div
        className="mx-auto w-full max-w-xl space-y-4 px-4 py-14 sm:px-6"
        aria-busy="true"
        aria-label="Verifying payment status"
      >
        <Skeleton className="h-52 w-full rounded-lg" />
      </div>
    );
  }

  if (orderQuery.isError || !order) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-14 sm:px-6">
        <StatusCard
          icon={<AlertCircle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to verify payment"
          description={
            orderQuery.error instanceof Error && orderQuery.error.message
              ? orderQuery.error.message
              : "We could not confirm this order's payment status right now."
          }
          actions={
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => {
                  void orderQuery.refetch();
                  void paymentsQuery.refetch();
                }}
              >
                Retry verification
              </Button>
              <Link
                href="/account/orders"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                View orders
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  // Always derive UI state from backend-verified order paymentStatus, not the route or query param.
  const verifiedPaid = order.paymentStatus === "paid";
  const verifiedPending = order.paymentStatus === "pending";
  const verifiedFailed = order.paymentStatus === "failed";
  const canRetry =
    !verifiedPaid &&
    order.paymentStatus !== "refunded" &&
    order.status !== "cancelled";

  let title = "Payment pending verification";
  let description =
    "Your payment status is being confirmed with the payment gateway. Please refresh in a moment.";
  let icon = <Clock className="h-6 w-6" aria-hidden="true" />;
  let cardTone = "border-warning/40 bg-warning-soft/40";
  let iconTone = "bg-warning text-warning-foreground";

  if (verifiedPaid) {
    title = "Payment confirmed";
    description =
      "GreenBasket has verified your payment with SSLCommerz. Thank you for your order.";
    icon = <CheckCircle2 className="h-6 w-6" aria-hidden="true" />;
    cardTone = "border-primary/30 bg-primary-soft/40";
    iconTone = "bg-primary text-primary-foreground";
  } else if (verifiedFailed) {
    title = "Payment failed";
    description =
      latestPayment?.failureReason ||
      "Your payment could not be completed. No duplicate order will be created when you retry.";
    icon = <XCircle className="h-6 w-6" aria-hidden="true" />;
    cardTone = "border-destructive/30 bg-destructive/5";
    iconTone = "bg-destructive text-destructive-foreground";
  } else if (!verifiedPending && expectedKind === "cancelled") {
    title = "Payment cancelled";
    description =
      "Your payment was cancelled before completion. You can retry with SSLCommerz or keep the order for Cash on Delivery.";
    icon = <XCircle className="h-6 w-6" aria-hidden="true" />;
    cardTone = "border-destructive/30 bg-destructive/5";
    iconTone = "bg-destructive text-destructive-foreground";
  } else if (expectedKind === "success" && verifiedPending) {
    title = "Payment verification pending";
    description =
      "We are still waiting for server-side confirmation from SSLCommerz. Do not pay again until verification completes.";
  }

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-14 sm:px-6">
      <Card className={cardTone}>
        <CardHeader className="space-y-4 p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <span
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${iconTone}`}
            >
              {icon}
            </span>
            <div className="space-y-1">
              <CardTitle className="text-xl">{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </CardHeader>

        <CardContent className="space-y-5 px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="space-y-2 rounded-lg border border-border bg-background/80 p-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Order number</span>
              <span className="font-semibold tabular-nums text-foreground">
                {order.orderNumber}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Order total</span>
              <span className="font-semibold tabular-nums text-foreground">
                {formatCurrency(order.totalAmount, order.currency)}
              </span>
            </div>
            {latestPayment ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Transaction ID</span>
                <span className="truncate font-mono text-xs text-foreground">
                  {latestPayment.transactionId}
                </span>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            {verifiedPending ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  void orderQuery.refetch();
                  void paymentsQuery.refetch();
                }}
                disabled={orderQuery.isFetching || paymentsQuery.isFetching}
              >
                <RefreshCw
                  className={`h-4 w-4 ${orderQuery.isFetching ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                Refresh status
              </Button>
            ) : null}

            {canRetry ? (
              <Button
                type="button"
                size="sm"
                onClick={handleRetryPayment}
                disabled={initPayment.isPending}
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                {initPayment.isPending
                  ? "Redirecting..."
                  : verifiedFailed
                    ? "Retry payment"
                    : "Pay with SSLCommerz"}
              </Button>
            ) : null}

            <Link
              href={`/account/orders/${encodeURIComponent(order.id)}`}
              className={buttonVariants({
                variant: canRetry ? "outline" : "default",
                size: "sm",
              })}
            >
              View order details
            </Link>
            <Link
              href="/account/orders"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Order history
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
