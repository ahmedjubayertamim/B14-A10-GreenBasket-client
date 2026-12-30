"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  PackageSearch,
  Search,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { StatusCard } from "@/components/common/status-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useManagerStoreProducts,
  useUpdateStoreProductAvailability,
  useUpdateStoreProductFeatured,
} from "@/hooks/use-manager-products";
import { useStoreManagerProfile } from "@/hooks/use-store-manager";
import { useStoreProductCatalogue } from "@/hooks/use-store-products";
import { formatCurrency } from "@/lib/format";
import type {
  ProductAvailability,
  PublicStoreProduct,
  StoreProductRecord,
} from "@/types/domain";

const PAGE_SIZE = 10;
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const AVAILABILITY_LABELS: Record<ProductAvailability, string> = {
  available: "Available",
  out_of_stock: "Out of stock",
  unavailable: "Unavailable",
};

function getAvailabilityBadgeVariant(availability: ProductAvailability) {
  switch (availability) {
    case "available":
      return "soft" as const;
    case "out_of_stock":
      return "warning" as const;
    case "unavailable":
    default:
      return "secondary" as const;
  }
}

export function ManagerProductsView() {
  const [page, setPage] = useState(1);
  const [availability, setAvailability] = useState<"" | ProductAvailability>("");
  const [featuredFilter, setFeaturedFilter] = useState<"" | "true" | "false">("");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const {
    data: managerRes,
    isPending: isManagerPending,
    isError: isManagerError,
    error: managerError,
    refetch: refetchManager,
  } = useStoreManagerProfile(true);

  const storeId = managerRes?.data?.storeId ?? "";
  const isObjectIdSearch = OBJECT_ID_REGEX.test(appliedSearch.trim());

  const {
    data: storeProductsRes,
    isPending: isProductsPending,
    isError: isProductsError,
    error: productsError,
    refetch: refetchProducts,
  } = useManagerStoreProducts(
    {
      page: appliedSearch && !isObjectIdSearch ? 1 : page,
      limit: appliedSearch && !isObjectIdSearch ? 100 : PAGE_SIZE,
      availability: availability || undefined,
      isFeatured:
        featuredFilter === "" ? undefined : featuredFilter === "true",
      productId: isObjectIdSearch ? appliedSearch.trim() : undefined,
    },
    Boolean(storeId)
  );

  // Enrich management rows with public product names/brands/images/categories.
  const { data: catalogueRes } = useStoreProductCatalogue(
    storeId,
    { page: 1, limit: 100 },
    Boolean(storeId)
  );

  const enrichmentMap = useMemo(() => {
    const map = new Map<string, PublicStoreProduct>();
    for (const item of catalogueRes?.data ?? []) {
      map.set(item.productId, item);
    }
    return map;
  }, [catalogueRes?.data]);

  const updateAvailability = useUpdateStoreProductAvailability();
  const updateFeatured = useUpdateStoreProductFeatured();

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setAvailability("");
    setFeaturedFilter("");
    setPage(1);
  };

  const handleAvailabilityChange = (
    record: StoreProductRecord,
    next: ProductAvailability
  ) => {
    if (record.availability === next) return;
    updateAvailability.mutate(
      { id: record._id, availability: next },
      {
        onSuccess: () => {
          toast.success(
            `Availability updated to ${AVAILABILITY_LABELS[next]}.`
          );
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

  const handleToggleFeatured = (record: StoreProductRecord) => {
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

  const filteredProducts = useMemo(() => {
    const rawProducts = storeProductsRes?.data ?? [];
    if (!appliedSearch || isObjectIdSearch) {
      return rawProducts;
    }
    const needle = appliedSearch.toLowerCase();
    return rawProducts.filter((record) => {
      const enriched = enrichmentMap.get(record.productId);
      const name = enriched?.product?.name?.toLowerCase() ?? "";
      const brand = enriched?.product?.brand?.toLowerCase() ?? "";
      const category = enriched?.category?.name?.toLowerCase() ?? "";
      return (
        name.includes(needle) ||
        brand.includes(needle) ||
        category.includes(needle) ||
        record.productId.toLowerCase().includes(needle)
      );
    });
  }, [appliedSearch, isObjectIdSearch, storeProductsRes?.data, enrichmentMap]);

  const pagination = storeProductsRes?.pagination;
  const totalPages =
    appliedSearch && !isObjectIdSearch ? 1 : (pagination?.totalPages ?? 1);
  const totalCount =
    appliedSearch && !isObjectIdSearch
      ? filteredProducts.length
      : (pagination?.total ?? 0);

  if (isManagerPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-72 w-full rounded-lg" />
      </div>
    );
  }

  if (isManagerError) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Store Products"
          description="Manage pricing, inventory, availability, and featured status."
        />
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load manager profile"
          description={
            managerError instanceof Error
              ? managerError.message
              : "Please try again."
          }
          actions={
            <Button variant="outline" onClick={() => void refetchManager()}>
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  if (!storeId) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Store Products"
          description="Manage pricing, inventory, availability, and featured status."
        />
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="No store assigned"
          description="Contact an administrator to assign a store to your account before managing products."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Store Products"
        description="Manage store-specific pricing, stock, availability, and featured listings."
        badge={
          <Badge variant="outline">
            {totalCount} {totalCount === 1 ? "product" : "products"}
          </Badge>
        }
      />

      {/* Search and filters */}
      <Card>
        <CardContent className="p-4 sm:p-5">
          <form
            onSubmit={handleSearchSubmit}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="manager-product-search">
                Search by name, brand, category, or Product ID
              </Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="manager-product-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="e.g. Organic Apple or 24-char product ID"
                  className="pl-9"
                  maxLength={100}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="manager-product-availability">Availability</Label>
              <Select
                id="manager-product-availability"
                value={availability}
                onChange={(e) => {
                  setAvailability(e.target.value as "" | ProductAvailability);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                <option value="available">Available</option>
                <option value="out_of_stock">Out of stock</option>
                <option value="unavailable">Unavailable</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="manager-product-featured">Featured</Label>
              <Select
                id="manager-product-featured"
                value={featuredFilter}
                onChange={(e) => {
                  setFeaturedFilter(e.target.value as "" | "true" | "false");
                  setPage(1);
                }}
              >
                <option value="">All listings</option>
                <option value="true">Featured only</option>
                <option value="false">Not featured</option>
              </Select>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-4">
              <Button type="submit" size="sm">
                Apply filters
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
              >
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Product listing */}
      {isProductsPending ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : isProductsError ? (
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load store products"
          description={
            productsError instanceof Error
              ? productsError.message
              : "Please try again."
          }
          actions={
            <Button variant="outline" onClick={() => void refetchProducts()}>
              Try again
            </Button>
          }
        />
      ) : filteredProducts.length === 0 ? (
        <StatusCard
          title={
            appliedSearch || availability || featuredFilter
              ? "No matching products"
              : "No products assigned yet"
          }
          description={
            appliedSearch || availability || featuredFilter
              ? "Try adjusting your search query or filters."
              : "Products must be assigned from the global catalogue by an administrator or via assignment ID."
          }
          icon={
            appliedSearch || availability || featuredFilter ? (
              <PackageSearch className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Boxes className="h-5 w-5" aria-hidden="true" />
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3">
            {filteredProducts.map((record) => {
              const enriched = enrichmentMap.get(record.productId);
              const productName =
                enriched?.product?.name ?? `Product ${record.productId.slice(-6)}`;
              const thumbnail = enriched?.product?.images?.[0]?.url;

              return (
                <Card key={record._id}>
                  <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                        {thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumbnail}
                            alt={productName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Boxes
                            className="h-5 w-5 text-muted-foreground"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/manager/products/${encodeURIComponent(record._id)}`}
                            className="truncate font-semibold text-foreground hover:text-primary hover:underline"
                          >
                            {productName}
                          </Link>
                          <Badge
                            variant={getAvailabilityBadgeVariant(
                              record.availability
                            )}
                          >
                            {AVAILABILITY_LABELS[record.availability]}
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
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="font-mono">
                            ID: {record.productId}
                          </span>
                          {enriched?.category?.name && (
                            <span>{enriched.category.name}</span>
                          )}
                          {enriched?.product?.unit && (
                            <span className="capitalize">
                              Unit: {enriched.product.unit}
                            </span>
                          )}
                        </p>
                        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums">
                          <span>
                            <span className="text-muted-foreground">Price: </span>
                            <strong className="text-foreground">
                              {formatCurrency(record.sellingPrice)}
                            </strong>
                          </span>
                          <span>
                            <span className="text-muted-foreground">Stock: </span>
                            <strong className="text-foreground">
                              {record.stockQuantity}
                            </strong>
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Select
                        aria-label={`Availability for ${productName}`}
                        value={record.availability}
                        disabled={updateAvailability.isPending}
                        onChange={(e) =>
                          handleAvailabilityChange(
                            record,
                            e.target.value as ProductAvailability
                          )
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
                        variant={record.isFeatured ? "default" : "outline"}
                        disabled={updateFeatured.isPending}
                        onClick={() => handleToggleFeatured(record)}
                        aria-pressed={record.isFeatured}
                      >
                        <Star className="h-3.5 w-3.5" aria-hidden="true" />
                        {record.isFeatured ? "Featured" : "Feature"}
                      </Button>

                      <Link
                        href={`/manager/products/${encodeURIComponent(record._id)}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        Details
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            ariaLabel="Store products pagination"
          />
        </div>
      )}
    </div>
  );
}
