"use client";

import { useState } from "react";
import Link from "next/link";
import { Package, Search, Store } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicCategories } from "@/hooks/use-categories";
import { usePublicProducts } from "@/hooks/use-public-products";
import { formatCurrency } from "@/lib/format";
import type { PublicGlobalProduct } from "@/types/domain";

const PAGE_LIMIT = 50;

function formatPriceRange(product: PublicGlobalProduct): string {
  if (!product.minPrice) {
    return "Price varies by store";
  }
  if (!product.maxPrice || product.minPrice === product.maxPrice) {
    return formatCurrency(product.minPrice, "BDT");
  }
  return `${formatCurrency(product.minPrice, "BDT")} – ${formatCurrency(product.maxPrice, "BDT")}`;
}

export function AllProductsSection({
  title = "All Products",
  description = "Browse every active product and see which local stores carry it.",
}: {
  title?: string;
  description?: string;
}) {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);

  const { data: categoriesData } = usePublicCategories({ limit: 50 });
  const categories = categoriesData?.data ?? [];

  const { data, isLoading, isError, refetch } = usePublicProducts({
    page,
    limit: PAGE_LIMIT,
    search: search || undefined,
    categoryId: categoryId || undefined,
  });

  const products = data?.data ?? [];
  const pagination = data?.pagination;
  const totalProducts = pagination?.total ?? products.length;
  const totalPages = pagination?.totalPages ?? 1;

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <section
      id="all-products"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {title}
            </h2>
            {!isLoading && !isError ? (
              <Badge variant="soft" className="tabular-nums">
                {totalProducts} {totalProducts === 1 ? "product" : "products"}
              </Badge>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => {
                const value = e.target.value;
                setSearchInput(value);
                if (!value.trim()) {
                  setPage(1);
                  setSearch("");
                }
              }}
              placeholder="Search products..."
              className="w-full pl-9 sm:w-64"
              aria-label="Search products"
            />
          </div>
          <select
            value={categoryId}
            onChange={(e) => {
              setPage(1);
              setCategoryId(e.target.value);
            }}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton key={idx} className="h-80 w-full rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <Card className="bg-muted/50">
          <CardHeader className="items-center p-6 text-center">
            <CardTitle className="text-base">
              Products are temporarily unavailable
            </CardTitle>
            <CardDescription>
              We could not load products right now. Please try again.
            </CardDescription>
            <Button
              size="sm"
              variant="outline"
              className="mt-2"
              onClick={() => void refetch()}
            >
              Try again
            </Button>
          </CardHeader>
        </Card>
      ) : products.length === 0 ? (
        <Card className="bg-muted/50">
          <CardHeader className="items-center p-8 text-center">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary">
              <Package className="h-5 w-5" aria-hidden="true" />
            </span>
            <CardTitle className="text-base">No products found</CardTitle>
            <CardDescription>
              {search || categoryId
                ? "Try clearing your search or category filter."
                : "No active products have been published yet."}
            </CardDescription>
            {search || categoryId ? (
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setCategoryId("");
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            ) : null}
          </CardHeader>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => {
              const image = product.images[0];
              const primaryStore = product.availableStores[0];
              const productHref = primaryStore
                ? `/stores/${encodeURIComponent(primaryStore.storeId)}/products/${encodeURIComponent(product._id)}`
                : null;

              return (
                <Card
                  key={product._id}
                  className="flex h-full flex-col overflow-hidden transition-colors hover:border-primary/40"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                    {image?.url ? (
                      <img
                        src={image.url}
                        alt={image.alt || product.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <Package className="h-10 w-10" aria-hidden="true" />
                      </div>
                    )}
                    {product.category ? (
                      <Badge
                        variant="secondary"
                        className="absolute left-2.5 top-2.5 bg-background/90 backdrop-blur-sm"
                      >
                        {product.category.name}
                      </Badge>
                    ) : null}
                  </div>

                  <CardContent className="flex flex-1 flex-col gap-3 p-4">
                    <div className="space-y-1">
                      <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground">
                        {productHref ? (
                          <Link
                            href={productHref}
                            className="hover:text-primary hover:underline underline-offset-4"
                          >
                            {product.name}
                          </Link>
                        ) : (
                          product.name
                        )}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {[product.brand, `Per ${product.unit}`]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>

                    <div className="mt-auto space-y-2.5 border-t border-border pt-3">
                      <p className="text-sm font-semibold tabular-nums text-foreground">
                        {formatPriceRange(product)}
                      </p>

                      {/* Store availability underneath each product */}
                      <div className="space-y-1.5">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <Store className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                          <span>Available at:</span>
                        </p>
                        {product.availableInAllStores ? (
                          <Badge variant="soft" className="text-xs">
                            All Stores
                          </Badge>
                        ) : product.availableStores.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {product.availableStores.map((store) => (
                              <Link
                                key={store.storeId}
                                href={`/stores/${encodeURIComponent(store.storeId)}/products/${encodeURIComponent(product._id)}`}
                                className="inline-flex items-center rounded-md border border-border bg-secondary/70 px-2 py-0.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
                              >
                                {store.storeName}
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Currently unavailable
                          </span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {totalPages > 1 ? (
            <div className="mt-8 flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              >
                Previous
              </Button>
              <span className="text-sm tabular-nums text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </Button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
