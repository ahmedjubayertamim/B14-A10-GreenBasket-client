"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Package, PackageSearch } from "lucide-react";

import { Pagination } from "@/components/common/pagination";
import { StatusCard } from "@/components/common/status-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { usePublicCategories } from "@/hooks/use-categories";
import { usePublicStore } from "@/hooks/use-stores";
import {
  useStoreProductCatalogue,
  type StoreCatalogueParams,
} from "@/hooks/use-store-products";
import type { CustomerCatalogueSort } from "@/types/domain";
import {
  DEFAULT_PAGE_SIZE,
  StoreProductFilters,
  validatePriceRange,
  type CatalogueFilterValues,
  type FeaturedFilter,
} from "./store-product-filters";
import {
  StoreProductCard,
  StoreProductCardSkeleton,
} from "./store-product-card";

const SORTS: ReadonlyArray<CustomerCatalogueSort> = [
  "newest",
  "price_asc",
  "price_desc",
  "name_asc",
];

const normalizeSearch = (value: string | null): string =>
  (value ?? "").trim().slice(0, 100);

const parsePage = (value: string | null): number => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0
    ? Math.min(parsed, 1000)
    : 1;
};

const parseLimit = (value: string | null): number => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0
    ? Math.min(parsed, 100)
    : DEFAULT_PAGE_SIZE;
};

const parseFeatured = (value: string | null): FeaturedFilter =>
  value === "true" || value === "false" ? value : "";

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

const isValidPriceParam = (value: string): boolean =>
  /^\d+(?:\.\d{1,2})?$/.test(value);

const parseCategoryParam = (value: string | null): string => {
  const trimmed = (value ?? "").trim();
  return OBJECT_ID_REGEX.test(trimmed) ? trimmed.toLowerCase() : "";
};

const parsePriceParam = (value: string | null): string => {
  const trimmed = (value ?? "").trim();
  return isValidPriceParam(trimmed) ? trimmed : "";
};

interface CatalogueUrlState extends CatalogueFilterValues {
  sort: CustomerCatalogueSort;
  page: number;
  limit: number;
}

const buildCatalogueHref = (storeId: string, state: CatalogueUrlState): string => {
  const params = new URLSearchParams();
  if (state.search) {
    params.set("search", state.search);
  }
  if (state.categoryId) {
    params.set("categoryId", state.categoryId);
  }
  if (state.isFeatured) {
    params.set("isFeatured", state.isFeatured);
  }
  if (state.minPrice) {
    params.set("minPrice", state.minPrice);
  }
  if (state.maxPrice) {
    params.set("maxPrice", state.maxPrice);
  }
  if (state.sort !== "newest") {
    params.set("sort", state.sort);
  }
  if (state.page > 1) {
    params.set("page", String(state.page));
  }
  if (state.limit !== DEFAULT_PAGE_SIZE) {
    params.set("limit", String(state.limit));
  }
  const query = params.toString();
  const base = `/stores/${encodeURIComponent(storeId)}/products`;
  return query ? `${base}?${query}` : base;
};

export function StoreCatalogueSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading store products"
    >
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-8 w-64 max-w-full" />
      <Skeleton className="h-36 w-full rounded-lg" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <StoreProductCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
}

interface StoreCatalogueContentProps {
  storeId: string;
}

export function StoreCatalogueContent({ storeId }: StoreCatalogueContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const search = normalizeSearch(searchParams.get("search"));
  const categoryId = parseCategoryParam(searchParams.get("categoryId"));
  const isFeatured = parseFeatured(searchParams.get("isFeatured"));
  const rawMinPrice = parsePriceParam(searchParams.get("minPrice"));
  const rawMaxPrice = parsePriceParam(searchParams.get("maxPrice"));
  // Guard against invalid ranges coming from hand-edited URLs before calling the API.
  const validPriceRange = validatePriceRange(rawMinPrice, rawMaxPrice) === null;
  const minPrice = validPriceRange ? rawMinPrice : "";
  const maxPrice = validPriceRange ? rawMaxPrice : "";
  const rawSort = searchParams.get("sort");
  const sort: CustomerCatalogueSort = SORTS.includes(
    rawSort as CustomerCatalogueSort
  )
    ? (rawSort as CustomerCatalogueSort)
    : "newest";
  const page = parsePage(searchParams.get("page"));
  const limit = parseLimit(searchParams.get("limit"));

  const state: CatalogueUrlState = {
    search,
    categoryId,
    isFeatured,
    minPrice,
    maxPrice,
    sort,
    page,
    limit,
  };

  const { data: categoriesData } = usePublicCategories({ page: 1, limit: 100 });
  const categories = categoriesData?.data ?? [];

  const {
    data: storeData,
    isPending: isStorePending,
    isError: isStoreError,
    error: storeError,
    refetch: refetchStore,
  } = usePublicStore(storeId);

  const storeErrorStatus =
    storeError instanceof ApiError ? storeError.status : undefined;
  const isStoreUnavailable =
    isStoreError && (storeErrorStatus === 404 || storeErrorStatus === 400);

  const catalogueParams: StoreCatalogueParams = {
    search: search || undefined,
    categoryId: categoryId || undefined,
    isFeatured: isFeatured === "" ? undefined : isFeatured === "true",
    minPrice: minPrice || undefined,
    maxPrice: maxPrice || undefined,
    sort,
    page,
    limit,
  };

  const {
    data: catalogueData,
    isPending: isCataloguePending,
    isError: isCatalogueError,
    error: catalogueError,
    refetch: refetchCatalogue,
  } = useStoreProductCatalogue(storeId, catalogueParams, !isStoreUnavailable);

  const products = catalogueData?.data ?? [];
  const pagination = catalogueData?.pagination;
  const storeName = storeData?.data?.name;
  const storeHref = `/stores/${encodeURIComponent(storeId)}`;
  const catalogueHref = `${storeHref}/products`;
  const hasActiveFilters = Boolean(
    search || categoryId || isFeatured || minPrice || maxPrice || sort !== "newest"
  );

  const navigate = (nextState: CatalogueUrlState) => {
    router.push(buildCatalogueHref(storeId, nextState));
  };

  const handleApply = (values: CatalogueFilterValues) => {
    navigate({ ...state, ...values, page: 1 });
  };

  const handleSortChange = (nextSort: CustomerCatalogueSort) => {
    navigate({ ...state, sort: nextSort, page: 1 });
  };

  const handleLimitChange = (nextLimit: number) => {
    navigate({ ...state, limit: nextLimit, page: 1 });
  };

  const handleClear = () => {
    router.push(catalogueHref);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link
            href="/stores"
            className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All stores
          </Link>
          {storeName ? (
            <>
              <span aria-hidden="true">/</span>
              <Link
                href={storeHref}
                className="hover:text-primary hover:underline underline-offset-4"
              >
                {storeName}
              </Link>
            </>
          ) : null}
        </div>

        {isStorePending ? (
          <Skeleton className="h-8 w-64 max-w-full" />
        ) : (
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {storeName ? `${storeName} products` : "Store products"}
            </h1>
            {pagination ? (
              <Badge variant="soft">{pagination.total} products</Badge>
            ) : null}
          </div>
        )}
      </div>

      {isStorePending ? (
        <StoreCatalogueSkeleton />
      ) : isStoreUnavailable ? (
        <StatusCard
          icon={<PackageSearch className="h-5 w-5" aria-hidden="true" />}
          title="Store not found"
          description="This store may be unavailable, inactive, or the link may be incorrect."
          actions={
            <Link href="/stores" className={buttonVariants({ size: "sm" })}>
              Browse stores
            </Link>
          }
        />
      ) : isStoreError ? (
        <StatusCard
          icon={<Package className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load store"
          description={
            storeError instanceof Error && storeError.message
              ? storeError.message
              : "We could not reach the GreenBasket API server right now."
          }
          actions={
            <Button size="sm" onClick={() => void refetchStore()}>
              Try again
            </Button>
          }
        />
      ) : (
        <>
          {/* Keyed by URL filters so inputs reset on back/forward navigation without effects. */}
          <StoreProductFilters
            key={`${search}|${categoryId}|${isFeatured}|${minPrice}|${maxPrice}|${sort}|${limit}`}
            values={{ search, categoryId, isFeatured, minPrice, maxPrice }}
            categories={categories}
            sort={sort}
            limit={limit}
            hasActiveFilters={hasActiveFilters}
            onApply={handleApply}
            onSortChange={handleSortChange}
            onLimitChange={handleLimitChange}
            onClear={handleClear}
          />

          {isCataloguePending ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <StoreProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : isCatalogueError ? (
            <StatusCard
              icon={<Package className="h-5 w-5" aria-hidden="true" />}
              title="Unable to load products"
              description={
                catalogueError instanceof Error && catalogueError.message
                  ? catalogueError.message
                  : "We could not load products for this store right now."
              }
              actions={
                <Button size="sm" onClick={() => void refetchCatalogue()}>
                  Try again
                </Button>
              }
            />
          ) : products.length === 0 ? (
            <StatusCard
              icon={<PackageSearch className="h-5 w-5" aria-hidden="true" />}
              title={hasActiveFilters ? "No matching products" : "No products available"}
              description={
                hasActiveFilters
                  ? "No products matched the selected filters in this store."
                  : "This store has not published any products yet."
              }
              actions={
                hasActiveFilters ? (
                  <Button variant="outline" size="sm" onClick={handleClear}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((item) => (
                  <StoreProductCard
                    key={item._id}
                    storeId={storeId}
                    item={item}
                  />
                ))}
              </div>

              {pagination ? (
                <div className="space-y-4">
                  <p className="text-center text-sm text-muted-foreground">
                    Page {pagination.page} of{" "}
                    {Math.max(1, pagination.totalPages)} &middot;{" "}
                    {pagination.total} products
                  </p>
                  <Pagination
                    page={pagination.page}
                    totalPages={pagination.totalPages}
                    ariaLabel="Store product pagination"
                    onPageChange={(nextPage) =>
                      navigate({ ...state, page: nextPage })
                    }
                  />
                </div>
              ) : null}
            </div>
          )}
        </>
      )}
    </div>
  );
}
