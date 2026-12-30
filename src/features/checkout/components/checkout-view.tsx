"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  RefreshCw,
  ShieldCheck,
  Store as StoreIcon,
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
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api/client";
import { useSession } from "@/lib/auth/auth-client";
import {
  buildCartFingerprint,
  clearCheckoutKey,
  getOrCreateCheckoutKey,
} from "@/lib/checkout/idempotency";
import { formatCurrency } from "@/lib/format";
import { normalizeSessionUser } from "@/features/auth";
import { useCart, useValidateCart } from "@/hooks/use-cart";
import { useCustomerProfile } from "@/hooks/use-customer";
import { useCreateOrder } from "@/hooks/use-orders";
import { usePublicStore } from "@/hooks/use-stores";
import { useStoreProductDetail } from "@/hooks/use-store-products";
import type {
  CartStoreGroup,
  CartValidationIssue,
  CustomerAddress,
} from "@/types/domain";

const MAX_NOTES_LENGTH = 500;

interface CheckoutFeedback {
  type: "error";
  message: string;
  status?: number;
  uncertain?: boolean;
}

function formatAddressLines(address: CustomerAddress): string {
  return [address.street, address.city, address.state, address.postalCode, address.country]
    .filter(Boolean)
    .join(", ");
}

function CheckoutItemLine({
  storeId,
  productId,
  quantity,
  lineTotal,
}: {
  storeId: string;
  productId: string;
  quantity: number;
  lineTotal: string;
}) {
  const { data, isPending } = useStoreProductDetail(storeId, productId);
  const name = data?.data?.product?.name ?? (isPending ? "Loading..." : "Product unavailable");

  return (
    <li className="flex items-start justify-between gap-3 text-sm">
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{name}</p>
        <p className="text-xs text-muted-foreground">Qty {quantity}</p>
      </div>
      <span className="shrink-0 font-medium tabular-nums text-foreground">
        {formatCurrency(lineTotal)}
      </span>
    </li>
  );
}

function CheckoutStoreGroup({ group }: { group: CartStoreGroup }) {
  const { data } = usePublicStore(group.storeId);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <StoreIcon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        <span>{data?.data?.name ?? "Store"}</span>
      </div>
      <ul className="space-y-2">
        {group.items.map((item) => (
          <CheckoutItemLine
            key={`${group.storeId}:${item.productId}`}
            storeId={group.storeId}
            productId={item.productId}
            quantity={item.quantity}
            lineTotal={item.lineTotal}
          />
        ))}
      </ul>
      <div className="flex justify-between border-t border-border pt-2 text-xs text-muted-foreground">
        <span>Store subtotal</span>
        <span className="font-medium tabular-nums text-foreground">
          {formatCurrency(group.subtotal)}
        </span>
      </div>
    </div>
  );
}

function ValidationIssues({
  issues,
  onRecheck,
  isRechecking,
}: {
  issues: CartValidationIssue[];
  onRecheck: () => void;
  isRechecking: boolean;
}) {
  return (
    <div
      role="alert"
      className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4"
    >
      <div className="flex items-start gap-2 text-sm font-medium text-destructive">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Your cart needs attention before checkout</span>
      </div>
      <ul className="list-disc space-y-1 pl-6 text-sm text-foreground">
        {issues.map((issue, index) => (
          <li key={`${issue.storeId}:${issue.productId}:${issue.code}:${index}`}>
            {issue.message}
            {issue.availableStock !== undefined
              ? ` (Available: ${issue.availableStock})`
              : ""}
            {issue.currentUnitPrice !== undefined
              ? ` (Updated price: ${formatCurrency(issue.currentUnitPrice)})`
              : ""}
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRecheck}
        disabled={isRechecking}
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        {isRechecking ? "Re-checking..." : "Re-check cart"}
      </Button>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading checkout"
    >
      <Skeleton className="h-8 w-44" />
      <div className="grid items-start gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-56 w-full rounded-lg" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
        <Skeleton className="h-80 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function CheckoutView() {
  const router = useRouter();
  const { data: session } = useSession();
  const user = normalizeSessionUser(session?.user);
  const isCustomer = user?.role === "customer" && !user.banned;

  const {
    data: cartData,
    isPending: isCartPending,
    isError: isCartError,
    error: cartError,
    refetch: refetchCart,
  } = useCart(isCustomer);
  const {
    data: profileData,
    isPending: isProfilePending,
    isError: isProfileError,
    error: profileError,
    refetch: refetchProfile,
  } = useCustomerProfile(isCustomer);

  const {
    mutate: validateCartMutate,
    isPending: isValidatingCart,
    data: validateCartResponse,
  } = useValidateCart();
  const createOrder = useCreateOrder();

  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [notes, setNotes] = useState("");
  const [feedback, setFeedback] = useState<CheckoutFeedback | null>(null);
  const submittingRef = useRef(false);
  const validatedCartVersionRef = useRef<string | null>(null);

  const cart = cartData?.data;
  const addresses = profileData?.data?.addresses ?? [];
  const effectiveAddressId =
    selectedAddressId && addresses.some((address) => address.id === selectedAddressId)
      ? selectedAddressId
      : (addresses.find((address) => address.isDefault)?.id ?? addresses[0]?.id ?? "");

  const validationResult = validateCartResponse?.data;

  const cartVersion =
    cart && cart.itemCount > 0
      ? `${cart.updatedAt}:${cart.subtotal}:${cart.itemCount}`
      : null;

  // Revalidate stock and prices once per cart snapshot before allowing submission.
  useEffect(() => {
    if (!cartVersion || validatedCartVersionRef.current === cartVersion) {
      return;
    }
    validatedCartVersionRef.current = cartVersion;
    validateCartMutate();
  }, [cartVersion, validateCartMutate]);

  const recheckCart = () => {
    validatedCartVersionRef.current = null;
    setFeedback(null);
    validateCartMutate(undefined, {
      onSuccess: (response) => {
        if (response.data.valid) {
          toast.success("Cart verified and ready for checkout");
        }
      },
      onError: (error) => {
        toast.error("Unable to verify cart", {
          description:
            error instanceof Error ? error.message : "Please try again.",
        });
      },
    });
  };

  const handlePlaceOrder = () => {
    if (!user || !cart || cart.itemCount === 0 || !effectiveAddressId) {
      return;
    }
    if (
      submittingRef.current ||
      createOrder.isPending ||
      isValidatingCart ||
      validationResult?.valid === false
    ) {
      return;
    }

    submittingRef.current = true;
    setFeedback(null);

    // Reusing the same key for an unchanged cart guarantees replay instead of
    // duplicate orders when retrying an uncertain request.
    const fingerprint = buildCartFingerprint(cart);
    const idempotencyKey = getOrCreateCheckoutKey(user.id, fingerprint);
    const trimmedNotes = notes.trim();

    createOrder.mutate(
      {
        idempotencyKey,
        addressId: effectiveAddressId,
        ...(trimmedNotes ? { notes: trimmedNotes } : {}),
      },
      {
        onSuccess: (response) => {
          clearCheckoutKey(user.id);
          toast.success(
            response.replayed
              ? "Previous order retrieved"
              : "Order placed successfully"
          );
          router.push(`/account/orders/${encodeURIComponent(response.data.id)}`);
        },
        onError: (error) => {
          const status = error instanceof ApiError ? error.status : undefined;
          const uncertain = status === undefined || status >= 500;
          let message =
            error instanceof Error && error.message
              ? error.message
              : "We could not place your order. Please try again.";

          if (status === 401) {
            message =
              "Your session expired. Sign in again and retry checkout; your submission key is preserved to prevent duplicates.";
          } else if (uncertain) {
            message =
              "We could not confirm whether your order was created. Retry safely using the same submission key so a duplicate order cannot be created.";
          }

          setFeedback({ type: "error", message, status, uncertain });
          toast.error("Checkout could not be completed", { description: message });
        },
        onSettled: () => {
          submittingRef.current = false;
        },
      }
    );
  };

  if (isCartPending || isProfilePending) {
    return <CheckoutSkeleton />;
  }

  if (isCartError) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
        <StatusCard
          icon={<Package className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load your cart"
          description={
            cartError instanceof Error && cartError.message
              ? cartError.message
              : "We could not load your cart right now."
          }
          actions={
            <Button size="sm" onClick={() => void refetchCart()}>
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  if (isProfileError) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
        <StatusCard
          icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load saved addresses"
          description={
            profileError instanceof Error && profileError.message
              ? profileError.message
              : "We could not load your delivery addresses right now."
          }
          actions={
            <Button size="sm" onClick={() => void refetchProfile()}>
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  if (!cart || cart.itemCount === 0) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-10 sm:px-6">
        <StatusCard
          icon={<Package className="h-5 w-5" aria-hidden="true" />}
          title="Your cart is empty"
          description="Add products to your cart before proceeding to checkout."
          actions={
            <Link href="/stores" className={buttonVariants({ size: "sm" })}>
              Browse stores
            </Link>
          }
        />
      </div>
    );
  }

  const canSubmit =
    Boolean(effectiveAddressId) &&
    !createOrder.isPending &&
    !isValidatingCart &&
    validationResult?.valid !== false;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to cart
      </Link>

      <PageHeader
        title="Checkout"
        description="Confirm your delivery address and place your order."
      />

      <div className="grid items-start gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="space-y-1 px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                Delivery address
              </CardTitle>
              <CardDescription>
                Choose one of your saved delivery addresses.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              {addresses.length === 0 ? (
                <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
                  <p className="text-sm text-muted-foreground">
                    You have no saved delivery addresses. Add one to your account
                    before placing an order.
                  </p>
                  <Link
                    href="/account/addresses"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Manage addresses
                  </Link>
                </div>
              ) : (
                <fieldset className="space-y-3">
                  <legend className="sr-only">Saved delivery addresses</legend>
                  {addresses.map((address) => {
                    const selected = effectiveAddressId === address.id;
                    return (
                      <label
                        key={address.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                          selected
                            ? "border-primary bg-primary-soft/40"
                            : "border-border hover:bg-muted/40"
                        }`}
                      >
                        <input
                          type="radio"
                          name="deliveryAddress"
                          value={address.id}
                          checked={selected}
                          onChange={() => {
                            setSelectedAddressId(address.id);
                            setFeedback(null);
                          }}
                          className="mt-1 h-4 w-4 shrink-0 accent-primary"
                        />
                        <span className="min-w-0 flex-1 space-y-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-foreground">
                              {address.label}
                            </span>
                            {address.isDefault ? (
                              <Badge variant="soft">Default</Badge>
                            ) : null}
                          </span>
                          <span className="block text-sm text-foreground">
                            {address.recipientName}
                          </span>
                          <span className="block text-sm text-muted-foreground">
                            {formatAddressLines(address)}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {address.phone}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </fieldset>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="space-y-1 px-5 py-4">
              <CardTitle className="text-base">Order notes</CardTitle>
              <CardDescription>
                Optional instructions for your delivery (maximum {MAX_NOTES_LENGTH}{" "}
                characters).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 px-5 pb-5">
              <Label htmlFor="order-notes" className="sr-only">
                Order notes
              </Label>
              <Textarea
                id="order-notes"
                value={notes}
                onChange={(event) =>
                  setNotes(event.target.value.slice(0, MAX_NOTES_LENGTH))
                }
                maxLength={MAX_NOTES_LENGTH}
                placeholder="e.g. Leave at the door, call on arrival..."
              />
              <p className="text-right text-xs text-muted-foreground">
                {notes.length}/{MAX_NOTES_LENGTH}
              </p>
            </CardContent>
          </Card>

          <div className="rounded-lg border border-warning/40 bg-warning-soft p-4 text-sm text-foreground">
            <div className="flex items-start gap-2">
              <CreditCard
                className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                aria-hidden="true"
              />
              <p>
                <strong>Payment is not yet integrated.</strong> Placing this
                order creates an unpaid order with no payment collection. Final
                prices and availability are verified by GreenBasket when the
                order is created.
              </p>
            </div>
          </div>

          {isValidatingCart ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
              Checking cart availability and prices...
            </div>
          ) : validationResult && !validationResult.valid ? (
            <ValidationIssues
              issues={validationResult.issues}
              onRecheck={recheckCart}
              isRechecking={isValidatingCart}
            />
          ) : null}

          {feedback ? (
            <div
              role="alert"
              className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>{feedback.message}</p>
              </div>
              {feedback.status === 401 ? (
                <Link
                  href={`/login?redirect=${encodeURIComponent("/checkout")}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Sign in again
                </Link>
              ) : null}
              {feedback.status === 409 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={recheckCart}
                >
                  Re-check cart
                </Button>
              ) : null}
              {feedback.uncertain ? (
                <Link
                  href="/account/orders"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Check your orders
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        <Card className="lg:sticky lg:top-24">
          <CardHeader className="space-y-1 border-b border-border px-5 py-4">
            <CardTitle className="text-base">Order summary</CardTitle>
            <CardDescription>
              {cart.itemCount} {cart.itemCount === 1 ? "line" : "lines"} ·{" "}
              {cart.totalQuantity} total{" "}
              {cart.totalQuantity === 1 ? "unit" : "units"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-5 py-5">
            <div className="space-y-4">
              {cart.storeGroups.map((group) => (
                <CheckoutStoreGroup key={group.storeId} group={group} />
              ))}
            </div>

            <div className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Items subtotal</span>
                <span className="font-medium tabular-nums text-foreground">
                  {formatCurrency(cart.subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  Delivery fee (not yet integrated)
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {formatCurrency("0.00")}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2 text-base">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-semibold tabular-nums text-foreground">
                  {formatCurrency(cart.subtotal)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Final prices and totals are verified by GreenBasket when the
                order is created.
              </p>
            </div>

            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={handlePlaceOrder}
              disabled={!canSubmit}
            >
              {createOrder.isPending
                ? "Placing order..."
                : "Place order"}
            </Button>

            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              {canSubmit ? (
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
              ) : (
                <ShieldCheck
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
              <span>
                Duplicate submissions are prevented with a unique checkout key.
                Your cart is cleared only after the order is confirmed.
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
