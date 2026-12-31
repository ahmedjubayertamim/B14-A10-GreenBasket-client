"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowRight,
  Package,
  Plus,
  Search,
  Store as StoreIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { ImageUpload } from "@/components/common/image-upload";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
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
  storeFormSchema,
  type StoreFormValues,
} from "@/features/admin/admin.schema";
import { formatStoreAddress } from "@/features/stores/components/store-address";
import { StoreLogo } from "@/features/stores/components/store-logo";
import {
  useAdminProducts,
  useAdminStores,
  useAssignProductToAllStores,
  useCreateStore,
} from "@/hooks/use-admin";
import type { ProductAvailability, StoreStatus } from "@/types/domain";

const PAGE_SIZE = 10;

function storeStatusBadgeVariant(status: StoreStatus) {
  switch (status) {
    case "active":
      return "soft" as const;
    case "suspended":
      return "destructive" as const;
    case "inactive":
    default:
      return "secondary" as const;
  }
}

export function AdminStoresView() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"" | StoreStatus>("");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [showBulkAssign, setShowBulkAssign] = useState(false);
  const [bulkProductId, setBulkProductId] = useState("");
  const [bulkPrice, setBulkPrice] = useState("");
  const [bulkCostPrice, setBulkCostPrice] = useState("");
  const [bulkStock, setBulkStock] = useState("50");
  const [bulkThreshold, setBulkThreshold] = useState("5");
  const [bulkAvailability, setBulkAvailability] =
    useState<ProductAvailability>("available");
  const [bulkFeatured, setBulkFeatured] = useState(false);

  const storesQuery = useAdminStores({
    page,
    limit: PAGE_SIZE,
    status: status || undefined,
    search: appliedSearch || undefined,
  });

  const activeProductsQuery = useAdminProducts(
    { page: 1, limit: 100, status: "active" },
    showBulkAssign
  );
  const activeStoresCountQuery = useAdminStores(
    { page: 1, limit: 1, status: "active" },
    true
  );

  const createStore = useCreateStore();
  const assignAllStores = useAssignProductToAllStores();

  const form = useForm<StoreFormValues>({
    resolver: zodResolver(storeFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      email: "",
      phone: "",
      street: "",
      city: "",
      district: "",
      postalCode: "",
      country: "Bangladesh",
      logo: "",
      coverImageUrl: "",
    },
  });

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatus("");
    setPage(1);
  };

  const onSubmitCreate = (values: StoreFormValues) => {
    createStore.mutate(
      {
        name: values.name,
        slug: values.slug,
        ...(values.description ? { description: values.description } : {}),
        email: values.email,
        phone: values.phone,
        address: {
          street: values.street,
          city: values.city,
          district: values.district,
          ...(values.postalCode ? { postalCode: values.postalCode } : {}),
          country: values.country,
        },
        ...(values.logo ? { logo: values.logo } : {}),
        ...(values.coverImageUrl
          ? { coverImageUrl: values.coverImageUrl }
          : {}),
      },
      {
        onSuccess: (res) => {
          toast.success(`Store "${res.data.name}" created.`);
          form.reset();
          setShowCreate(false);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Failed to create store."
          );
        },
      }
    );
  };

  const stores = storesQuery.data?.data ?? [];
  const pagination = storesQuery.data?.pagination;
  const totalCount = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;
  const activeProducts = activeProductsQuery.data?.data ?? [];
  const activeStoreTotal = activeStoresCountQuery.data?.pagination?.total ?? 0;

  const handleBulkProductChange = (productId: string) => {
    setBulkProductId(productId);
    const selected = activeProducts.find((item) => item._id === productId);
    if (selected?.unitPrice) {
      setBulkPrice(selected.unitPrice);
    }
  };

  const handleBulkAssignSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!bulkProductId) {
      toast.error("Please select a product.");
      return;
    }
    if (!bulkPrice.trim() || !/^\d+(?:\.\d{1,2})?$/.test(bulkPrice.trim())) {
      toast.error("Enter a valid selling price (e.g. 120 or 120.50).");
      return;
    }
    if (!bulkStock.trim() || !/^\d+(?:\.\d{1,3})?$/.test(bulkStock.trim())) {
      toast.error("Enter a valid stock quantity.");
      return;
    }

    const selected = activeProducts.find((item) => item._id === bulkProductId);
    assignAllStores.mutate(
      {
        productId: bulkProductId,
        sellingPrice: bulkPrice.trim(),
        ...(bulkCostPrice.trim() ? { costPrice: bulkCostPrice.trim() } : {}),
        stockQuantity: bulkStock.trim(),
        ...(bulkThreshold.trim() ? { lowStockThreshold: bulkThreshold.trim() } : {}),
        availability: bulkAvailability,
        isFeatured: bulkFeatured,
      },
      {
        onSuccess: (res) => {
          toast.success(
            res.message ||
              `Added "${selected?.name ?? "Product"}" to all active stores.`
          );
          setBulkProductId("");
          setBulkPrice("");
          setBulkCostPrice("");
          setBulkStock("50");
          setBulkThreshold("5");
          setBulkAvailability("available");
          setBulkFeatured(false);
          setShowBulkAssign(false);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to add product to all stores."
          );
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stores"
        description="Create, update, activate, deactivate, suspend, or remove GreenBasket stores."
        badge={
          <Badge variant="outline">
            {totalCount} {totalCount === 1 ? "store" : "stores"}
          </Badge>
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={showBulkAssign ? "secondary" : "outline"}
              onClick={() => {
                setShowBulkAssign((prev) => !prev);
                setShowCreate(false);
              }}
            >
              {showBulkAssign ? (
                <>
                  <X className="h-4 w-4" aria-hidden="true" />
                  Close
                </>
              ) : (
                <>
                  <Package className="h-4 w-4" aria-hidden="true" />
                  Add Product to All Stores
                </>
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={showCreate ? "outline" : "default"}
              onClick={() => {
                setShowCreate((prev) => !prev);
                setShowBulkAssign(false);
              }}
            >
              {showCreate ? (
                <>
                  <X className="h-4 w-4" aria-hidden="true" />
                  Cancel
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create store
                </>
              )}
            </Button>
          </div>
        }
      />

      {showBulkAssign && (
        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Package className="h-4 w-4 text-primary" aria-hidden="true" />
              Add Product to All Active Stores
            </CardTitle>
            <CardDescription>
              Assign one global product to all {activeStoreTotal} active stores
              in a single click. Stores that already have this product are
              automatically skipped.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            {activeProductsQuery.isPending ? (
              <Skeleton className="h-24 w-full" />
            ) : activeProducts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No active global products found. Create a product first under
                Products.
              </p>
            ) : (
              <form
                onSubmit={handleBulkAssignSubmit}
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
                  <Label htmlFor="bulk-assign-product">Select Product</Label>
                  <Select
                    id="bulk-assign-product"
                    value={bulkProductId}
                    onChange={(e) => handleBulkProductChange(e.target.value)}
                  >
                    <option value="">Choose an active product...</option>
                    {activeProducts.map((product) => (
                      <option key={product._id} value={product._id}>
                        {product.name} ({product.sku})
                        {product.unitPrice ? ` — ৳${product.unitPrice}` : ""}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bulk-assign-price">Selling Price</Label>
                  <Input
                    id="bulk-assign-price"
                    inputMode="decimal"
                    placeholder="120.00"
                    value={bulkPrice}
                    onChange={(e) => setBulkPrice(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bulk-assign-cost">
                    Cost Price (optional)
                  </Label>
                  <Input
                    id="bulk-assign-cost"
                    inputMode="decimal"
                    placeholder="95.00"
                    value={bulkCostPrice}
                    onChange={(e) => setBulkCostPrice(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bulk-assign-stock">Stock Quantity</Label>
                  <Input
                    id="bulk-assign-stock"
                    inputMode="decimal"
                    placeholder="50"
                    value={bulkStock}
                    onChange={(e) => setBulkStock(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bulk-assign-threshold">
                    Low Stock Threshold
                  </Label>
                  <Input
                    id="bulk-assign-threshold"
                    inputMode="decimal"
                    placeholder="5"
                    value={bulkThreshold}
                    onChange={(e) => setBulkThreshold(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bulk-assign-availability">Availability</Label>
                  <Select
                    id="bulk-assign-availability"
                    value={bulkAvailability}
                    onChange={(e) =>
                      setBulkAvailability(e.target.value as ProductAvailability)
                    }
                  >
                    <option value="available">Available</option>
                    <option value="out_of_stock">Out of stock</option>
                    <option value="unavailable">Unavailable</option>
                  </Select>
                </div>

                <div className="flex items-center gap-2 pt-6">
                  <input
                    id="bulk-assign-featured"
                    type="checkbox"
                    className="h-4 w-4 rounded border-border"
                    checked={bulkFeatured}
                    onChange={(e) => setBulkFeatured(e.target.checked)}
                  />
                  <Label htmlFor="bulk-assign-featured">
                    Featured in stores
                  </Label>
                </div>

                <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-3">
                  <Button
                    type="submit"
                    disabled={
                      assignAllStores.isPending || activeStoreTotal === 0
                    }
                  >
                    {assignAllStores.isPending
                      ? "Adding to all stores..."
                      : `Add to All Stores (${activeStoreTotal})`}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowBulkAssign(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {showCreate && (
        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Create New Store</CardTitle>
            <CardDescription>
              Submits to POST /api/stores. New stores are created with active
              status by default.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form
              onSubmit={form.handleSubmit(onSubmitCreate)}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="space-y-1.5">
                <Label htmlFor="create-store-name">Store Name</Label>
                <Input
                  id="create-store-name"
                  placeholder="GreenBasket Dhanmondi"
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-store-slug">Slug</Label>
                <Input
                  id="create-store-slug"
                  placeholder="greenbasket-dhanmondi"
                  {...form.register("slug")}
                />
                {form.formState.errors.slug && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.slug.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-store-email">Store Email</Label>
                <Input
                  id="create-store-email"
                  type="email"
                  placeholder="dhanmondi@greenbasket.com"
                  {...form.register("email")}
                />
                {form.formState.errors.email && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-store-phone">Phone</Label>
                <Input
                  id="create-store-phone"
                  placeholder="+8801700000000"
                  {...form.register("phone")}
                />
                {form.formState.errors.phone && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.phone.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="create-store-description">
                  Description (optional)
                </Label>
                <Textarea
                  id="create-store-description"
                  rows={2}
                  {...form.register("description")}
                />
                {form.formState.errors.description && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="create-store-street">Street Address</Label>
                <Input
                  id="create-store-street"
                  placeholder="House 12, Road 5"
                  {...form.register("street")}
                />
                {form.formState.errors.street && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.street.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-store-city">City</Label>
                <Input id="create-store-city" {...form.register("city")} />
                {form.formState.errors.city && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.city.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-store-district">District</Label>
                <Input
                  id="create-store-district"
                  {...form.register("district")}
                />
                {form.formState.errors.district && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.district.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-store-postal">
                  Postal Code (optional)
                </Label>
                <Input
                  id="create-store-postal"
                  {...form.register("postalCode")}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-store-country">Country</Label>
                <Input
                  id="create-store-country"
                  {...form.register("country")}
                />
                {form.formState.errors.country && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.country.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-1">
                <ImageUpload
                  label="Store Logo (optional)"
                  description="Square logo shown on store cards and headers."
                  scope="store"
                  aspect="square"
                  value={form.watch("logo") || ""}
                  onChange={(url) =>
                    form.setValue("logo", url, { shouldDirty: true })
                  }
                />
              </div>

              <div className="sm:col-span-1">
                <ImageUpload
                  label="Store Cover Image (optional)"
                  description="Wide cover banner for the store page."
                  scope="store"
                  aspect="banner"
                  value={form.watch("coverImageUrl") || ""}
                  onChange={(url) =>
                    form.setValue("coverImageUrl", url, { shouldDirty: true })
                  }
                />
              </div>

              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Button type="submit" disabled={createStore.isPending}>
                  {createStore.isPending ? "Creating..." : "Create store"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4 sm:p-5">
          <form
            onSubmit={handleSearch}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="admin-store-search">Search stores</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="admin-store-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by name, slug, or city..."
                  className="pl-9"
                  maxLength={100}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-store-status">Status</Label>
              <Select
                id="admin-store-status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as "" | StoreStatus);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </Select>
            </div>

            <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-3">
              <Button type="submit" size="sm">
                Apply filters
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
              >
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Listing */}
      {storesQuery.isPending ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : storesQuery.isError ? (
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load stores"
          description={
            storesQuery.error instanceof Error
              ? storesQuery.error.message
              : "Please try again."
          }
          actions={
            <Button
              variant="outline"
              onClick={() => void storesQuery.refetch()}
            >
              Try again
            </Button>
          }
        />
      ) : stores.length === 0 ? (
        <StatusCard
          icon={<StoreIcon className="h-5 w-5" aria-hidden="true" />}
          title={
            appliedSearch || status ? "No matching stores" : "No stores yet"
          }
          description={
            appliedSearch || status
              ? "Try adjusting your search or status filter."
              : "Create your first GreenBasket store to begin."
          }
        />
      ) : (
        <div className="space-y-4">
          {stores.map((store) => (
            <Card key={store._id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <StoreLogo
                    name={store.name}
                    logo={store.logo}
                    className="h-12 w-12 shrink-0"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/stores/${encodeURIComponent(store._id)}`}
                        className="truncate font-semibold text-foreground hover:text-primary hover:underline"
                      >
                        {store.name}
                      </Link>
                      <Badge
                        variant={storeStatusBadgeVariant(store.status)}
                        className="capitalize"
                      >
                        {store.status}
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      <span className="font-mono">{store.slug}</span> •{" "}
                      {store.email} • {store.phone}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {formatStoreAddress(store.address)}
                    </p>
                  </div>
                </div>

                <Link
                  href={`/admin/stores/${encodeURIComponent(store._id)}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Manage
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          ))}

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            ariaLabel="Admin stores pagination"
          />
        </div>
      )}
    </div>
  );
}
