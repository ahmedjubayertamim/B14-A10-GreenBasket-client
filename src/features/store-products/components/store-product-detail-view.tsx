"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  Minus,
  Package,
  PackageSearch,
  Plus,
  ShoppingCart,
  Star,
} from "lucide-react";

import { StatusCard } from "@/components/common/status-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { normalizeSessionUser } from "@/features/auth";
import { ApiError } from "@/lib/api/client";
import { useSession } from "@/lib/auth/auth-client";
import { formatCurrency } from "@/lib/format";
import { useAddCartItem } from "@/hooks/use-cart";
import { usePublicStore } from "@/hooks/use-stores";
import {
  useStoreProductDetail,
} from "@/hooks/use-store-products";
import type { PublicStoreProduct } from "@/types/domain";

const MAX_QUANTITY = 100;
const DIGITS_ONLY = /^\d*$/;

interface StoreProductDetailViewProps {
  storeId: string;
  productId: string;
}

interface Feedback {
  type: "success" | "error";
  message: string;
}

function ProductImages({ item }: { item: PublicStoreProduct }) {
  const images = item.product?.images ?? [];
  const [activeIndex, setActiveIndex] = useState(0);
  const name = item.product?.name ?? "Product";
  const activeImage = images[activeIndex] ?? images[0];

  return (
    <div className="space-y-3">
      <div className="flex h-72 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/60 sm:h-96">
        {activeImage?.url ? (
          // Product images come from arbitrary admin-configured external URLs.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activeImage.url}
            alt={activeImage.alt || name}
            className="h-full w-full object-contain"
          />
        ) : (
          <div
            className="flex flex-col items-center gap-2 text-muted-foreground"
            role="img"
            aria-label="No product image available"
          >
            <Package className="h-12 w-12 text-primary/60" aria-hidden="true" />
            <span className="text-sm">No image available</span>
          </div>
        )}
      </div>

      {images.length > 1 ? (
        <div className="flex flex-wrap gap-2" aria-label="Product images">
          {images.map((image, index) => (
            <button
              key={`${image.publicId}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View image ${index + 1}`}
              aria-pressed={index === activeIndex}
              className={`h-16 w-16 overflow-hidden rounded-md border bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                index === activeIndex
                  ? "border-primary ring-1 ring-primary"
                  : "border-border"
              }`}
            >
              {/* Product images come from arbitrary admin-configured external URLs. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt={image.alt || `${name} thumbnail ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function PurchasePanel({
  item,
  productName,
}: {
  item: PublicStoreProduct;
  productName: string;
}) {
  const { data: session, isPending: isSessionPending } = useSession();
  const user = normalizeSessionUser(session?.user);
  const addCartItem = useAddCartItem();
  const [quantityInput, setQuantityInput] = useState("1");
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const parsed = Number.parseInt(quantityInput, 10);
  const quantity = Math.min(
    Math.max(Number.isFinite(parsed) ? parsed : 1, 1),
    MAX_QUANTITY
  );
  const setQuantity = (next: number) =>
    setQuantityInput(String(Math.min(Math.max(next, 1), MAX_QUANTITY)));

  const currentPath = `/stores/${encodeURIComponent(item.storeId)}/products/${encodeURIComponent(item.productId)}`;
  const loginHref = `/login?redirect=${encodeURIComponent(currentPath)}`;
  const isCustomer = user?.role === "customer" && !user.banned;

  const handleAddToCart = () => {
    setFeedback(null);
    addCartItem.mutate(
      {
        storeId: item.storeId,
        productId: item.productId,
        quantity,
      },
      {
        onSuccess: () => {
          const message = `Added ${quantity} ${quantity === 1 ? "item" : "items"} of ${productName} to your cart.`;
          setFeedback({ type: "success", message });
          setQuantityInput("1");
          toast.success("Added to cart", { description: message });
        },
        onError: (error) => {
          const message =
            error instanceof Error && error.message
              ? error.message
              : "We could not add this product to your cart. Please try again.";
          setFeedback({ type: "error", message });
          toast.error("Unable to add to cart", { description: message });
        },
      }
    );
  };

  return (
    <Card>
      <CardHeader className="space-y-1 p-5 sm:p-6">
        <CardDescription className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Price
        </CardDescription>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-3xl font-semibold tracking-tight text-foreground">
            {formatCurrency(item.sellingPrice)}
          </span>
          {item.product?.unit ? (
            <span className="text-sm text-muted-foreground">
              per {item.product.unit}
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {item.inStock ? (
            <Badge variant="soft">In stock</Badge>
          ) : (
            <Badge variant="secondary">Out of stock</Badge>
          )}
          {item.isFeatured ? (
            <Badge variant="default" className="gap-1">
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              Featured
            </Badge>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6">
        {isSessionPending ? (
          <Skeleton className="h-11 w-full" />
        ) : !user ? (
          <div className="space-y-3 rounded-lg border border-border bg-muted/40 p-4">
            <p className="text-sm text-muted-foreground">
              Sign in with a customer account to add this product to your cart.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={loginHref}
                className={buttonVariants({ size: "sm" })}
              >
                Sign in to purchase
              </Link>
              <Link
                href="/register"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Create account
              </Link>
            </div>
          </div>
        ) : !isCustomer ? (
          <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            {user.banned
              ? "Your account is suspended and cannot place cart orders."
              : "Shopping cart is available to customer accounts only. You are signed in with a different role."}
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="product-quantity">Quantity</Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-10 w-10"
                  onClick={() => setQuantity(quantity - 1)}
                  disabled={!item.inStock || quantity <= 1 || addCartItem.isPending}
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Input
                  id="product-quantity"
                  type="text"
                  inputMode="numeric"
                  value={quantityInput}
                  onChange={(event) => {
                    if (DIGITS_ONLY.test(event.target.value)) {
                      setQuantityInput(event.target.value);
                    }
                  }}
                  onBlur={() => setQuantity(quantity)}
                  disabled={!item.inStock || addCartItem.isPending}
                  aria-label="Product quantity"
                  className="h-10 w-16 text-center"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-10 w-10"
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={!item.inStock || quantity >= MAX_QUANTITY || addCartItem.isPending}
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Maximum {MAX_QUANTITY} per addition.
              </p>
            </div>

            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={handleAddToCart}
              disabled={!item.inStock || addCartItem.isPending}
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              {addCartItem.isPending
                ? "Adding to cart..."
                : item.inStock
                  ? "Add to cart"
                  : "Out of stock"}
            </Button>
          </>
        )}

        {feedback ? (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`rounded-md border p-3 text-sm ${
              feedback.type === "success"
                ? "border-primary/30 bg-primary-soft text-accent-foreground"
                : "border-destructive/30 bg-destructive/10 text-destructive"
            }`}
          >
            <div className="flex items-start gap-2">
              {feedback.type === "success" ? (
                <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : null}
              <div className="space-y-1">
                <p>{feedback.message}</p>
                {feedback.type === "success" ? (
                  <Link
                    href="/cart"
                    className="inline-block font-medium underline underline-offset-4"
                  >
                    View cart
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function StoreProductDetailContent({
  item,
  storeName,
}: {
  item: PublicStoreProduct;
  storeName?: string;
}) {
  const product = item.product;
  const name = product?.name ?? "Product details unavailable";
  const storeHref = `/stores/${encodeURIComponent(item.storeId)}`;
  const catalogueHref = `${storeHref}/products`;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <Link
          href="/stores"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All stores
        </Link>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link href="/stores" className="hover:text-primary hover:underline underline-offset-4">
            Stores
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={storeHref}
            className="hover:text-primary hover:underline underline-offset-4"
          >
            {storeName || "Store"}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={catalogueHref}
            className="hover:text-primary hover:underline underline-offset-4"
          >
            Products
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-foreground" aria-current="page">
            {name}
          </span>
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <ProductImages key={item.productId} item={item} />

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {item.category ? (
                <Badge variant="outline">{item.category.name}</Badge>
              ) : null}
              {product?.brand ? (
                <Badge variant="secondary">{product.brand}</Badge>
              ) : null}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {name}
            </h1>
            {product?.description ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                No description provided for this product.
              </p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-muted/40 p-4 text-sm">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Brand
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {product?.brand || "Not specified"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Category
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {item.category?.name || "Uncategorized"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Unit
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {product?.unit || "Not specified"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Availability
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {item.inStock ? "In stock" : "Out of stock"}
              </dd>
            </div>
          </dl>

          <PurchasePanel key={`${item.storeId}:${item.productId}`} item={item} productName={name} />
        </div>
      </div>
    </div>
  );
}

export function StoreProductDetailView({
  storeId,
  productId,
}: StoreProductDetailViewProps) {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
  } = useStoreProductDetail(storeId, productId);
  const { data: storeData } = usePublicStore(storeId);

  if (isPending) {
    return <StoreProductDetailSkeleton />;
  }

  if (isError) {
    const status = error instanceof ApiError ? error.status : undefined;
    const notFound = status === 404 || status === 400;
    const catalogueHref = `/stores/${encodeURIComponent(storeId)}/products`;

    return (
      <div className="mx-auto w-full max-w-2xl space-y-4 px-4 py-14 sm:px-6">
        <Link
          href={catalogueHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to store products
        </Link>
        <StatusCard
          icon={
            notFound ? (
              <PackageSearch className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Package className="h-5 w-5" aria-hidden="true" />
            )
          }
          title={notFound ? "Product not found" : "Unable to load product"}
          description={
            notFound
              ? "This product may be unavailable in this store, or the link may be incorrect."
              : error instanceof Error && error.message
                ? error.message
                : "We could not load product details right now."
          }
          actions={
            notFound ? (
              <Link
                href={catalogueHref}
                className={buttonVariants({ size: "sm" })}
              >
                Browse store products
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
          title="Product not found"
          description="This product is currently unavailable."
          actions={
            <Link
              href={`/stores/${encodeURIComponent(storeId)}/products`}
              className={buttonVariants({ size: "sm" })}
            >
              Browse store products
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <StoreProductDetailContent
      item={data.data}
      storeName={storeData?.data?.name}
    />
  );
}

export function StoreProductDetailSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading product details"
    >
      <Skeleton className="h-5 w-24" />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-lg sm:h-96" />
        <div className="space-y-6">
          <div className="space-y-3">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-56 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
