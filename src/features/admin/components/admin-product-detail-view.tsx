"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  Star,
  Store,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { ImageUpload } from "@/components/common/image-upload";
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
import { Textarea } from "@/components/ui/textarea";
import {
  PRODUCT_UNIT_OPTIONS,
  assignStoreProductFormSchema,
  productFormSchema,
  type AssignStoreProductFormValues,
  type ProductFormValues,
} from "@/features/admin/admin.schema";
import {
  useAdminCategories,
  useAdminDeleteStoreProduct,
  useAdminProduct,
  useAdminStoreProductsForStore,
  useAdminStores,
  useAdminUpdateStoreProduct,
  useArchiveProduct,
  useAssignProductToAllStores,
  useAssignProductToStore,
  useDeleteProduct,
  useUpdateProduct,
} from "@/hooks/use-admin";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type {
  ProductAvailability,
  ProductImage,
  StoreProductRecord,
  UploadedImageResult,
} from "@/types/domain";

interface AdminProductDetailViewProps {
  productId: string;
}

export function AdminProductDetailView({
  productId,
}: AdminProductDetailViewProps) {
  const router = useRouter();
  const [inspectStoreId, setInspectStoreId] = useState("");
  const [draftImages, setDraftImages] = useState<UploadedImageResult[] | null>(
    null
  );

  const productQuery = useAdminProduct(productId, true);
  const categoriesQuery = useAdminCategories({ page: 1, limit: 100 });
  const activeStoresQuery = useAdminStores({
    page: 1,
    limit: 100,
    status: "active",
  });
  const allStoresQuery = useAdminStores({ page: 1, limit: 100 });

  const storeProductsQuery = useAdminStoreProductsForStore(
    inspectStoreId,
    productId,
    Boolean(inspectStoreId)
  );

  const updateProduct = useUpdateProduct();
  const archiveProduct = useArchiveProduct();
  const deleteProduct = useDeleteProduct();
  const assignStoreProduct = useAssignProductToStore();
  const assignAllStores = useAssignProductToAllStores();
  const updateStoreProduct = useAdminUpdateStoreProduct();
  const deleteStoreProduct = useAdminDeleteStoreProduct();

  const product = productQuery.data?.data;
  const activeStores = activeStoresQuery.data?.data ?? [];
  const allStores = allStoresQuery.data?.data ?? [];
  const categories = categoriesQuery.data?.data ?? [];

  const editForm = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      sku: "",
      brand: "",
      description: "",
      categoryId: "",
      unit: "piece",
      unitPrice: "",
      status: "active",
    },
  });

  const assignForm = useForm<AssignStoreProductFormValues>({
    resolver: zodResolver(assignStoreProductFormSchema),
    defaultValues: {
      storeId: "",
      sellingPrice: "",
      costPrice: "",
      stockQuantity: "",
      lowStockThreshold: "0",
      availability: "available",
      isFeatured: false,
    },
  });

  useEffect(() => {
    if (!product) return;
    editForm.reset({
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      brand: product.brand ?? "",
      description: product.description ?? "",
      categoryId: product.categoryId,
      unit: product.unit,
      unitPrice: product.unitPrice ?? "",
      status: product.status,
    });
    if (product.unitPrice && !assignForm.getValues("sellingPrice")) {
      assignForm.setValue("sellingPrice", product.unitPrice);
    }
  }, [product, editForm, assignForm]);

  const productImages: UploadedImageResult[] =
    draftImages ??
    (product?.images ?? []).map((img) => ({
      id: img.publicId,
      url: img.url,
      displayUrl: img.url,
      ...(img.width ? { width: img.width } : {}),
      ...(img.height ? { height: img.height } : {}),
      size: 0,
      mimeType: "image/jpeg" as const,
    }));

  const onSubmitEdit = (values: ProductFormValues) => {
    if (!product) return;
    const images: ProductImage[] = productImages.map((img) => ({
      url: img.displayUrl || img.url,
      publicId: img.id,
      ...(img.width ? { width: img.width } : {}),
      ...(img.height ? { height: img.height } : {}),
    }));

    updateProduct.mutate(
      {
        id: product._id,
        payload: {
          name: values.name,
          slug: values.slug,
          sku: values.sku,
          ...(values.brand ? { brand: values.brand } : {}),
          ...(values.description ? { description: values.description } : {}),
          categoryId: values.categoryId,
          unit: values.unit,
          ...(values.unitPrice ? { unitPrice: values.unitPrice } : {}),
          images,
          status: values.status,
        },
      },
      {
        onSuccess: () => {
          setDraftImages(null);
          toast.success("Product updated.");
        },
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Failed to update product."
          ),
      }
    );
  };

  const handleArchive = () => {
    if (!product) return;
    archiveProduct.mutate(product._id, {
      onSuccess: () => toast.success("Product archived."),
      onError: (err) =>
        toast.error(
          err instanceof Error ? err.message : "Failed to archive product."
        ),
    });
  };

  const handleRestore = () => {
    if (!product) return;
    updateProduct.mutate(
      { id: product._id, payload: { status: "active" } },
      {
        onSuccess: () => toast.success("Product restored to active."),
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Failed to restore product."
          ),
      }
    );
  };

  const handleDelete = () => {
    if (!product) return;
    if (
      !window.confirm(
        `Permanently delete "${product.name}"? Products assigned to stores cannot be deleted (archive instead).`
      )
    ) {
      return;
    }

    deleteProduct.mutate(product._id, {
      onSuccess: () => {
        toast.success("Product deleted.");
        router.push("/admin/products");
      },
      onError: (err) =>
        toast.error(
          err instanceof Error
            ? err.message
            : "Cannot delete product (may be assigned to stores)."
        ),
    });
  };

  const onSubmitAssign = (values: AssignStoreProductFormValues) => {
    if (!product) return;
    assignStoreProduct.mutate(
      {
        storeId: values.storeId,
        productId: product._id,
        sellingPrice: values.sellingPrice,
        ...(values.costPrice ? { costPrice: values.costPrice } : {}),
        stockQuantity: values.stockQuantity,
        ...(values.lowStockThreshold
          ? { lowStockThreshold: values.lowStockThreshold }
          : {}),
        availability: values.availability,
        isFeatured: values.isFeatured,
      },
      {
        onSuccess: () => {
          toast.success("Product assigned to store.");
          setInspectStoreId(values.storeId);
          assignForm.reset();
        },
        onError: (err) =>
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to assign product to store."
          ),
      }
    );
  };

  const handleAssignAllBranches = async () => {
    if (!product) return;
    const valid = await assignForm.trigger([
      "sellingPrice",
      "stockQuantity",
      "lowStockThreshold",
      "availability",
    ]);
    if (!valid) {
      toast.error("Enter selling price and stock quantity first.");
      return;
    }

    const values = assignForm.getValues();
    if (
      !window.confirm(
        `Add "${product.name}" to ALL active branches (${activeStores.length}) at ${formatCurrency(values.sellingPrice)} with stock ${values.stockQuantity}? Already-assigned branches will be skipped.`
      )
    ) {
      return;
    }

    assignAllStores.mutate(
      {
        productId: product._id,
        sellingPrice: values.sellingPrice,
        ...(values.costPrice ? { costPrice: values.costPrice } : {}),
        stockQuantity: values.stockQuantity,
        ...(values.lowStockThreshold
          ? { lowStockThreshold: values.lowStockThreshold }
          : {}),
        availability: values.availability,
        isFeatured: values.isFeatured,
      },
      {
        onSuccess: (res) => {
          toast.success(res.message);
        },
        onError: (err) =>
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to assign product to all branches."
          ),
      }
    );
  };

  const handleUpdateListing = (
    listing: StoreProductRecord,
    payload: { availability?: ProductAvailability; isFeatured?: boolean }
  ) => {
    updateStoreProduct.mutate(
      { id: listing._id, payload },
      {
        onSuccess: () => toast.success("Store listing updated."),
        onError: (err) =>
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to update store listing."
          ),
      }
    );
  };

  const handleRemoveListing = (listing: StoreProductRecord) => {
    if (!window.confirm("Remove this product assignment from the store?")) {
      return;
    }
    deleteStoreProduct.mutate(listing._id, {
      onSuccess: () => toast.success("Assignment removed."),
      onError: (err) =>
        toast.error(
          err instanceof Error ? err.message : "Failed to remove assignment."
        ),
    });
  };

  if (productQuery.isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-80 w-full rounded-lg" />
      </div>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/products"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to products
        </Link>
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Product not found"
          description={
            productQuery.error instanceof Error
              ? productQuery.error.message
              : "Could not load product details."
          }
          actions={
            <Button
              variant="outline"
              onClick={() => void productQuery.refetch()}
            >
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  const listings = storeProductsQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Link
          href="/admin/products"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to products
        </Link>

        <PageHeader
          title={product.name}
          description={`SKU: ${product.sku} • Updated ${formatDateTime(product.updatedAt)}`}
          badge={
            <Badge
              variant={
                product.status === "active"
                  ? "soft"
                  : product.status === "archived"
                    ? "warning"
                    : "secondary"
              }
              className="capitalize"
            >
              {product.status}
            </Badge>
          }
          actions={
            <div className="flex flex-wrap gap-2">
              {product.status === "archived" ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={updateProduct.isPending}
                  onClick={handleRestore}
                >
                  Restore to active
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={archiveProduct.isPending}
                  onClick={handleArchive}
                >
                  <Archive className="h-4 w-4" aria-hidden="true" />
                  Archive
                </Button>
              )}
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={deleteProduct.isPending}
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </Button>
            </div>
          }
        />
      </div>

      {/* Edit global product */}
      <Card>
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="text-base">Master Product Details</CardTitle>
          <CardDescription>PATCH /api/products/:id</CardDescription>
        </CardHeader>
        <CardContent className="p-5">
          <form
            onSubmit={editForm.handleSubmit(onSubmitEdit)}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="space-y-1.5">
              <Label htmlFor="edit-prod-name">Product Name</Label>
              <Input id="edit-prod-name" {...editForm.register("name")} />
              {editForm.formState.errors.name && (
                <p className="text-xs text-destructive">
                  {editForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-prod-slug">Slug</Label>
              <Input id="edit-prod-slug" {...editForm.register("slug")} />
              {editForm.formState.errors.slug && (
                <p className="text-xs text-destructive">
                  {editForm.formState.errors.slug.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-prod-sku">SKU</Label>
              <Input id="edit-prod-sku" {...editForm.register("sku")} />
              {editForm.formState.errors.sku && (
                <p className="text-xs text-destructive">
                  {editForm.formState.errors.sku.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-prod-brand">Brand</Label>
              <Input id="edit-prod-brand" {...editForm.register("brand")} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-prod-cat">Category</Label>
              <Select id="edit-prod-cat" {...editForm.register("categoryId")}>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name} ({cat.status})
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-prod-unit">Unit</Label>
              <Select id="edit-prod-unit" {...editForm.register("unit")}>
                {PRODUCT_UNIT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-prod-unit-price">
                Unit Price (optional)
              </Label>
              <Input
                id="edit-prod-unit-price"
                inputMode="decimal"
                placeholder="120.00"
                {...editForm.register("unitPrice")}
              />
              {editForm.formState.errors.unitPrice && (
                <p className="text-xs text-destructive">
                  {editForm.formState.errors.unitPrice.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-prod-status">Status</Label>
              <Select id="edit-prod-status" {...editForm.register("status")}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="archived">Archived</option>
              </Select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="edit-prod-desc">Description</Label>
              <Textarea
                id="edit-prod-desc"
                rows={3}
                {...editForm.register("description")}
              />
            </div>

            <div className="sm:col-span-2">
              <ImageUpload
                label="Product Images"
                description="First image is the main product image. Upload up to 10 images."
                scope="product"
                multiple
                maxFiles={10}
                values={productImages}
                onChangeMultiple={setDraftImages}
              />
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={updateProduct.isPending}>
                {updateProduct.isPending ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Assign to store */}
      <Card>
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Store className="h-4 w-4 text-primary" aria-hidden="true" />
            Assign Product to Store
          </CardTitle>
          <CardDescription>
            POST /api/store-products (only active products can be assigned to
            active stores)
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5">
          {product.status !== "active" ? (
            <p className="text-sm text-muted-foreground">
              Activate this product before assigning it to a store.
            </p>
          ) : (
            <form
              onSubmit={assignForm.handleSubmit(onSubmitAssign)}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <div className="space-y-1.5">
                <Label htmlFor="assign-store">Store</Label>
                <Select id="assign-store" {...assignForm.register("storeId")}>
                  <option value="">Select an active store</option>
                  {activeStores.map((store) => (
                    <option key={store._id} value={store._id}>
                      {store.name}
                    </option>
                  ))}
                </Select>
                {assignForm.formState.errors.storeId && (
                  <p className="text-xs text-destructive">
                    {assignForm.formState.errors.storeId.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="assign-price">Selling Price</Label>
                <Input
                  id="assign-price"
                  inputMode="decimal"
                  placeholder="120.00"
                  {...assignForm.register("sellingPrice")}
                />
                {assignForm.formState.errors.sellingPrice && (
                  <p className="text-xs text-destructive">
                    {assignForm.formState.errors.sellingPrice.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="assign-cost">Cost Price (optional)</Label>
                <Input
                  id="assign-cost"
                  inputMode="decimal"
                  placeholder="95.00"
                  {...assignForm.register("costPrice")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="assign-stock">Stock Quantity</Label>
                <Input
                  id="assign-stock"
                  inputMode="decimal"
                  placeholder="50"
                  {...assignForm.register("stockQuantity")}
                />
                {assignForm.formState.errors.stockQuantity && (
                  <p className="text-xs text-destructive">
                    {assignForm.formState.errors.stockQuantity.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="assign-threshold">Low Stock Threshold</Label>
                <Input
                  id="assign-threshold"
                  inputMode="decimal"
                  placeholder="5"
                  {...assignForm.register("lowStockThreshold")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="assign-avail">Availability</Label>
                <Select
                  id="assign-avail"
                  {...assignForm.register("availability")}
                >
                  <option value="available">Available</option>
                  <option value="out_of_stock">Out of stock</option>
                  <option value="unavailable">Unavailable</option>
                </Select>
              </div>

              <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
                <input
                  id="assign-featured"
                  type="checkbox"
                  className="h-4 w-4 rounded border-border"
                  {...assignForm.register("isFeatured")}
                />
                <Label htmlFor="assign-featured">Featured in store</Label>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-3">
                <Button
                  type="submit"
                  disabled={
                    assignStoreProduct.isPending || assignAllStores.isPending
                  }
                >
                  {assignStoreProduct.isPending
                    ? "Assigning..."
                    : "Assign to selected store"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={
                    assignAllStores.isPending ||
                    assignStoreProduct.isPending ||
                    activeStores.length === 0
                  }
                  onClick={() => void handleAssignAllBranches()}
                >
                  <Store className="h-4 w-4" aria-hidden="true" />
                  {assignAllStores.isPending
                    ? "Adding to all branches..."
                    : `Add to All Branches (${activeStores.length})`}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Inspect existing store assignment */}
      <Card>
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="text-base">
            Manage Store-Specific Listing
          </CardTitle>
          <CardDescription>
            Select a store to view, toggle featured/availability, or remove this
            product assignment (GET /api/store-products?storeId=...).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 p-5">
          <div className="max-w-sm space-y-1.5">
            <Label htmlFor="inspect-store">Select Store</Label>
            <Select
              id="inspect-store"
              value={inspectStoreId}
              onChange={(e) => setInspectStoreId(e.target.value)}
            >
              <option value="">Choose a store...</option>
              {allStores.map((store) => (
                <option key={store._id} value={store._id}>
                  {store.name} ({store.status})
                </option>
              ))}
            </Select>
          </div>

          {inspectStoreId && storeProductsQuery.isPending ? (
            <Skeleton className="h-20 w-full" />
          ) : inspectStoreId && listings.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              This product is not assigned to the selected store.
            </p>
          ) : (
            listings.map((listing) => (
              <div
                key={listing._id}
                className="flex flex-col gap-3 rounded-lg border border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1 text-sm tabular-nums">
                  <p className="font-semibold text-foreground">
                    Price: {formatCurrency(listing.sellingPrice)} • Stock:{" "}
                    {listing.stockQuantity}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Low stock threshold: {listing.lowStockThreshold}
                    {listing.costPrice
                      ? ` • Cost: ${formatCurrency(listing.costPrice)}`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Select
                    aria-label="Listing availability"
                    value={listing.availability}
                    disabled={updateStoreProduct.isPending}
                    onChange={(e) =>
                      handleUpdateListing(listing, {
                        availability: e.target.value as ProductAvailability,
                      })
                    }
                    className="h-9 w-36 text-xs"
                  >
                    <option value="available">Available</option>
                    <option value="out_of_stock">Out of stock</option>
                    <option value="unavailable">Unavailable</option>
                  </Select>

                  <Button
                    type="button"
                    size="sm"
                    variant={listing.isFeatured ? "default" : "outline"}
                    disabled={updateStoreProduct.isPending}
                    onClick={() =>
                      handleUpdateListing(listing, {
                        isFeatured: !listing.isFeatured,
                      })
                    }
                  >
                    <Star className="h-3.5 w-3.5" aria-hidden="true" />
                    {listing.isFeatured ? "Featured" : "Feature"}
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={deleteStoreProduct.isPending}
                    onClick={() => handleRemoveListing(listing)}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
