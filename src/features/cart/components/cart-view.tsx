"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Store as StoreIcon,
  Trash2,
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCart,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from "@/hooks/use-cart";
import { usePublicStore } from "@/hooks/use-stores";
import { useStoreProductDetail } from "@/hooks/use-store-products";
import { formatCurrency } from "@/lib/format";
import type { CartItemView, CartStoreGroup } from "@/types/domain";

const MAX_QUANTITY = 1000;

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function CartItemRow({
  storeId,
  item,
}: {
  storeId: string;
  item: CartItemView;
}) {
  const { data, isPending } = useStoreProductDetail(storeId, item.productId);
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const [itemError, setItemError] = useState<string | null>(null);

  const product = data?.data?.product;
  const name = product?.name ?? (isPending ? "Loading product..." : "Product unavailable");
  const image = product?.images?.[0];
  const busy = updateItem.isPending || removeItem.isPending;

  const handleQuantity = (nextQuantity: number) => {
    if (nextQuantity < 1 || nextQuantity > MAX_QUANTITY) {
      return;
    }
    setItemError(null);
    updateItem.mutate(
      { storeId, productId: item.productId, quantity: nextQuantity },
      {
        onError: (error) => {
          const message = getErrorMessage(
            error,
            "We could not update the item quantity. Please try again."
          );
          setItemError(message);
          toast.error("Unable to update quantity", { description: message });
        },
      }
    );
  };

  const handleRemove = () => {
    setItemError(null);
    removeItem.mutate(
      { storeId, productId: item.productId },
      {
        onSuccess: () => {
          toast.success("Item removed from cart");
        },
        onError: (error) => {
          const message = getErrorMessage(
            error,
            "We could not remove this item. Please try again."
          );
          setItemError(message);
          toast.error("Unable to remove item", { description: message });
        },
      }
    );
  };

  return (
    <li className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted/60">
          {image?.url ? (
            // Product images come from arbitrary admin-configured external URLs.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image.url}
              alt={image.alt || name}
              className="h-full w-full object-cover"
            />
          ) : (
            <Package className="h-7 w-7 text-primary/60" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          <p className="text-xs text-muted-foreground">
            {product?.brand ? `${product.brand} · ` : ""}
            {product?.unit ? `per ${product.unit} · ` : ""}
            {formatCurrency(item.unitPrice)} each
          </p>
          {!isPending && !product ? (
            <Badge variant="warning">Product details unavailable</Badge>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => handleQuantity(item.quantity - 1)}
            disabled={busy || item.quantity <= 1}
            aria-label={`Decrease quantity of ${name}`}
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <span
            className="min-w-8 text-center text-sm font-medium tabular-nums"
            aria-label={`Quantity ${item.quantity}`}
          >
            {item.quantity}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => handleQuantity(item.quantity + 1)}
            disabled={busy || item.quantity >= MAX_QUANTITY}
            aria-label={`Increase quantity of ${name}`}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        <span className="min-w-24 text-right text-sm font-semibold tabular-nums text-foreground">
          {formatCurrency(item.lineTotal)}
        </span>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={handleRemove}
          disabled={busy}
          aria-label={`Remove ${name} from cart`}
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      {itemError ? (
        <p role="alert" className="w-full text-xs text-destructive sm:pl-20">
          {itemError}
        </p>
      ) : null}
    </li>
  );
}

function CartStoreGroupCard({ group }: { group: CartStoreGroup }) {
  const { data } = usePublicStore(group.storeId);
  const store = data?.data;
  const catalogueHref = `/stores/${encodeURIComponent(group.storeId)}/products`;

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <StoreIcon className="h-4 w-4 text-primary" aria-hidden="true" />
            <CardTitle className="text-base">
              {store?.name ?? "Store"}
            </CardTitle>
            <Badge variant="soft">{group.itemCount} items</Badge>
          </div>
          <Link
            href={catalogueHref}
            className="text-xs font-medium text-primary hover:underline underline-offset-4"
          >
            Continue shopping at this store
          </Link>
        </div>
        <div className="text-sm text-muted-foreground">
          Store subtotal:{" "}
          <span className="font-semibold text-foreground">
            {formatCurrency(group.subtotal)}
          </span>
        </div>
      </CardHeader>
      <CardContent className="px-5 py-1">
        <ul className="divide-y divide-border">
          {group.items.map((item) => (
            <CartItemRow
              key={`${group.storeId}:${item.productId}`}
              storeId={group.storeId}
              item={item}
            />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export function CartSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading cart"
    >
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div
              key={idx}
              className="space-y-4 rounded-lg border border-border p-5"
            >
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ))}
        </div>
        <Skeleton className="h-52 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function CartView() {
  const { data, isPending, isError, error, refetch } = useCart(true);
  const clearCart = useClearCart();
  const [confirmClear, setConfirmClear] = useState(false);

  const cart = data?.data;
  const isEmpty = !isPending && !isError && (cart?.itemCount ?? 0) === 0;

  const handleClearCart = () => {
    clearCart.mutate(undefined, {
      onSuccess: () => {
        setConfirmClear(false);
        toast.success("Cart cleared");
      },
      onError: (mutationError) => {
        toast.error("Unable to clear cart", {
          description:
            mutationError instanceof Error && mutationError.message
              ? mutationError.message
              : "Please try again.",
        });
      },
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        title="Shopping Cart"
        description="Review items from GreenBasket stores before checkout."
        badge={
          cart ? (
            <Badge variant="soft">
              {cart.itemCount} {cart.itemCount === 1 ? "line" : "lines"}
            </Badge>
          ) : undefined
        }
      />

      {isPending ? (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div
                key={idx}
                className="space-y-4 rounded-lg border border-border p-5"
                aria-hidden="true"
              >
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-16 w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-52 w-full rounded-lg" aria-hidden="true" />
        </div>
      ) : isError ? (
        <StatusCard
          icon={<ShoppingCart className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load your cart"
          description={
            error instanceof Error && error.message
              ? error.message
              : "We could not reach the GreenBasket API server right now."
          }
          actions={
            <Button size="sm" onClick={() => void refetch()}>
              Try again
            </Button>
          }
        />
      ) : isEmpty ? (
        <StatusCard
          icon={<ShoppingCart className="h-5 w-5" aria-hidden="true" />}
          title="Your cart is empty"
          description="Browse active stores to add fresh groceries to your basket."
          actions={
            <Link href="/stores" className={buttonVariants({ size: "sm" })}>
              Browse stores
            </Link>
          }
        />
      ) : cart ? (
        <div className="grid items-start gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.storeGroups.map((group) => (
              <CartStoreGroupCard key={group.storeId} group={group} />
            ))}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/stores"
                className="text-sm font-medium text-primary hover:underline underline-offset-4"
              >
                Continue shopping
              </Link>

              {confirmClear ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Clear all items?
                  </span>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleClearCart}
                    disabled={clearCart.isPending}
                  >
                    {clearCart.isPending ? "Clearing..." : "Confirm clear"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmClear(false)}
                    disabled={clearCart.isPending}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmClear(true)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Clear cart
                </Button>
              )}
            </div>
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
            <CardContent className="space-y-4 px-5 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-lg font-semibold tabular-nums text-foreground">
                  {formatCurrency(cart.subtotal)}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Prices and totals are verified by GreenBasket at checkout.
              </p>
              <Link
                href="/checkout"
                className={buttonVariants({ size: "lg", className: "w-full" })}
              >
                Proceed to checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
