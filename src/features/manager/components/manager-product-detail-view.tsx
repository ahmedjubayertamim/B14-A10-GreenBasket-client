"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowLeft,
  Boxes,
  Star,
  Trash2,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  storeProductInventorySchema,
  storeProductPricingSchema,
  type StoreProductInventoryFormValues,
  type StoreProductPricingFormValues,
} from "@/features/manager/manager.schema";
import {
  useManagerStoreProduct,
  useRemoveStoreProduct,
  useUpdateStoreProductAvailability,
  useUpdateStoreProductFeatured,
  useUpdateStoreProductInventory,
  useUpdateStoreProductPricing,
} from "@/hooks/use-manager-products";
import { useStoreProductDetail } from "@/hooks/use-store-products";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { ProductAvailability } from "@/types/domain";

interface ManagerProductDetailViewProps {
  storeProductId: string;
}

export function ManagerProductDetailView({
  storeProductId,
}: ManagerProductDetailViewProps) {
  const router = useRouter();

  const {
    data: recordRes,
    isPending,
    isError,
    error,
    refetch,
  } = useManagerStoreProduct(storeProductId, true);

  const record = recordRes?.data;

  const { data: publicDetailRes } = useStoreProductDetail(
    record?.storeId ?? "",
    record?.productId ?? "",
    Boolean(record?.storeId && record?.productId)
  );

  const publicDetail = publicDetailRes?.data;
  const productName =
    publicDetail?.product?.name ??
    (record ? `Product ${record.productId.slice(-6)}` : "Store Product");

  const updatePricing = useUpdateStoreProductPricing();
  const updateInventory = useUpdateStoreProductInventory();
  const updateAvailability = useUpdateStoreProductAvailability();
  const updateFeatured = useUpdateStoreProductFeatured();
  const removeProduct = useRemoveStoreProduct();

  const pricingForm = useForm<StoreProductPricingFormValues>({
    resolver: zodResolver(storeProductPricingSchema),
    defaultValues: {
      sellingPrice: "",
      costPrice: "",
    },
  });

  const inventoryForm = useForm<StoreProductInventoryFormValues>({
    resolver: zodResolver(storeProductInventorySchema),
    defaultValues: {
      stockQuantity: "",
      lowStockThreshold: "0",
    },
  });

  useEffect(() => {
    if (!record) return;
    pricingForm.reset({
      sellingPrice: record.sellingPrice,
      costPrice: record.costPrice ?? "",
    });
    inventoryForm.reset({
      stockQuantity: record.stockQuantity,
      lowStockThreshold: record.lowStockThreshold,
    });
  }, [record, pricingForm, inventoryForm]);

  const onSubmitPricing = (values: StoreProductPricingFormValues) => {
    if (!record) return;
    updatePricing.mutate(
      {
        id: record._id,
        sellingPrice: values.sellingPrice,
        ...(values.costPrice !== undefined && values.costPrice !== ""
          ? { costPrice: values.costPrice }
          : {}),
      },
      {
        onSuccess: () => {
          toast.success("Pricing updated successfully.");
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Failed to update pricing."
          );
        },
      }
    );
  };

  const onSubmitInventory = (values: StoreProductInventoryFormValues) => {
    if (!record) return;
    updateInventory.mutate(
      {
        id: record._id,
        stockQuantity: values.stockQuantity,
        lowStockThreshold: values.lowStockThreshold,
      },
      {
        onSuccess: () => {
          toast.success("Inventory updated successfully.");
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Failed to update inventory."
          );
        },
      }
    );
  };

  const handleAvailabilityChange = (next: ProductAvailability) => {
    if (!record || record.availability === next) return;
    updateAvailability.mutate(
      { id: record._id, availability: next },
      {
        onSuccess: () => {
          toast.success("Availability status updated.");
        },
        onError: (err) => {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to update availability."
          );
        },
      }
    );
  };

  const handleToggleFeatured = () => {
    if (!record) return;
    updateFeatured.mutate(
      { id: record._id, isFeatured: !record.isFeatured },
      {
        onSuccess: () => {
          toast.success(
            record.isFeatured
              ? "Product removed from featured."
              : "Product marked as featured."
          );
        },
        onError: (err) => {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to update featured status."
          );
        },
      }
    );
  };

  const handleRemove = () => {
    if (!record) return;
    if (
      !window.confirm(
        `Remove "${productName}" from your store catalogue? This will not delete the global product.`
      )
    ) {
      return;
    }

    removeProduct.mutate(record._id, {
      onSuccess: () => {
        toast.success("Product removed from store.");
        router.push("/manager/products");
      },
      onError: (err) => {
        toast.error(
          err instanceof Error
            ? err.message
            : "Failed to remove product from store."
        );
      },
    });
  };

  if (isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-44 w-full rounded-lg" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (isError || !record) {
    return (
      <div className="space-y-6">
        <Link
          href="/manager/products"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to products
        </Link>
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Store product not found"
          description={
            error instanceof Error
              ? error.message
              : "This listing may have been removed or belongs to another store."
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

  const imageUrl = publicDetail?.product?.images?.[0]?.url;

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Link
          href="/manager/products"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to products
        </Link>

        <PageHeader
          title={productName}
          description={`Listing ID: ${record._id}`}
          badge={
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={
                  record.availability === "available"
                    ? "soft"
                    : record.availability === "out_of_stock"
                      ? "warning"
                      : "secondary"
                }
                className="capitalize"
              >
                {record.availability.replaceAll("_", " ")}
              </Badge>
              {record.isFeatured && (
                <Badge variant="outline" className="gap-1">
                  <Star
                    className="h-3 w-3 fill-warning text-warning"
                    aria-hidden="true"
                  />
                  Featured
                </Badge>
              )}
            </div>
          }
          actions={
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={removeProduct.isPending}
              onClick={handleRemove}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Remove from store
            </Button>
          }
        />
      </div>

      {/* Product summary */}
      <Card>
        <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt={productName}
                className="h-full w-full object-cover"
              />
            ) : (
              <Boxes
                className="h-8 w-8 text-muted-foreground"
                aria-hidden="true"
              />
            )}
          </div>
          <div className="grid flex-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Product ID
              </p>
              <p className="mt-0.5 break-all font-mono text-xs text-foreground">
                {record.productId}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Current Selling Price
              </p>
              <p className="mt-0.5 font-semibold tabular-nums text-foreground">
                {formatCurrency(record.sellingPrice)}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Current Stock
              </p>
              <p className="mt-0.5 font-semibold tabular-nums text-foreground">
                {record.stockQuantity}
                {publicDetail?.product?.unit
                  ? ` ${publicDetail.product.unit}`
                  : ""}
              </p>
            </div>
            {publicDetail?.category?.name && (
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Category
                </p>
                <p className="mt-0.5 text-foreground">
                  {publicDetail.category.name}
                </p>
              </div>
            )}
            {publicDetail?.product?.brand && (
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Brand
                </p>
                <p className="mt-0.5 text-foreground">
                  {publicDetail.product.brand}
                </p>
              </div>
            )}
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Last Updated
              </p>
              <p className="mt-0.5 text-foreground">
                {formatDateTime(record.updatedAt)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Availability & Featured controls */}
      <Card>
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="text-base">Visibility &amp; Status</CardTitle>
          <CardDescription>
            Control whether customers can order this product and whether it is
            featured on your store page.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full space-y-1.5 sm:max-w-xs">
            <Label htmlFor="detail-availability">Availability Status</Label>
            <Select
              id="detail-availability"
              value={record.availability}
              disabled={updateAvailability.isPending}
              onChange={(e) =>
                handleAvailabilityChange(e.target.value as ProductAvailability)
              }
            >
              <option value="available">Available</option>
              <option value="out_of_stock">Out of stock</option>
              <option value="unavailable">Unavailable</option>
            </Select>
          </div>
          <Button
            type="button"
            variant={record.isFeatured ? "default" : "outline"}
            disabled={updateFeatured.isPending}
            onClick={handleToggleFeatured}
            aria-pressed={record.isFeatured}
          >
            <Star className="h-4 w-4" aria-hidden="true" />
            {record.isFeatured ? "Featured product" : "Mark as featured"}
          </Button>
        </CardContent>
      </Card>

      {/* Pricing & Inventory forms */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Store-Specific Pricing</CardTitle>
            <CardDescription>
              Update via PATCH /api/store-products/:id/pricing
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form
              onSubmit={pricingForm.handleSubmit(onSubmitPricing)}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="sellingPrice">Selling Price (BDT)</Label>
                <Input
                  id="sellingPrice"
                  type="text"
                  inputMode="decimal"
                  placeholder="e.g. 120.00"
                  {...pricingForm.register("sellingPrice")}
                />
                {pricingForm.formState.errors.sellingPrice && (
                  <p className="text-xs text-destructive">
                    {pricingForm.formState.errors.sellingPrice.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="costPrice">Cost Price (BDT, optional)</Label>
                <Input
                  id="costPrice"
                  type="text"
                  inputMode="decimal"
                  placeholder="e.g. 95.00"
                  {...pricingForm.register("costPrice")}
                />
                {pricingForm.formState.errors.costPrice && (
                  <p className="text-xs text-destructive">
                    {pricingForm.formState.errors.costPrice.message}
                  </p>
                )}
              </div>

              <Button type="submit" disabled={updatePricing.isPending}>
                {updatePricing.isPending ? "Saving..." : "Save pricing"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Inventory Management</CardTitle>
            <CardDescription>
              Update via PATCH /api/store-products/:id/inventory
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form
              onSubmit={inventoryForm.handleSubmit(onSubmitInventory)}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="stockQuantity">Stock Quantity</Label>
                <Input
                  id="stockQuantity"
                  type="text"
                  inputMode="decimal"
                  placeholder="e.g. 50"
                  {...inventoryForm.register("stockQuantity")}
                />
                {inventoryForm.formState.errors.stockQuantity && (
                  <p className="text-xs text-destructive">
                    {inventoryForm.formState.errors.stockQuantity.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
                <Input
                  id="lowStockThreshold"
                  type="text"
                  inputMode="decimal"
                  placeholder="e.g. 5"
                  {...inventoryForm.register("lowStockThreshold")}
                />
                {inventoryForm.formState.errors.lowStockThreshold && (
                  <p className="text-xs text-destructive">
                    {inventoryForm.formState.errors.lowStockThreshold.message}
                  </p>
                )}
              </div>

              <Button type="submit" disabled={updateInventory.isPending}>
                {updateInventory.isPending ? "Saving..." : "Save inventory"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
