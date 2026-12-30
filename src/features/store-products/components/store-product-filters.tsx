"use client";

import { useState, type FormEvent } from "react";
import { Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { Category, CustomerCatalogueSort } from "@/types/domain";

const PRICE_PATTERN = /^\d+(?:\.\d{1,2})?$/;
const MAX_PRICE_INTEGER_DIGITS = 12;
const MAX_SEARCH_LENGTH = 100;

export const DEFAULT_PAGE_SIZE = 12;
export const PAGE_SIZE_OPTIONS = [12, 24, 48] as const;

export type FeaturedFilter = "" | "true" | "false";

export interface CatalogueFilterValues {
  search: string;
  categoryId: string;
  isFeatured: FeaturedFilter;
  minPrice: string;
  maxPrice: string;
}

interface StoreProductFiltersProps {
  values: CatalogueFilterValues;
  categories: Category[];
  sort: CustomerCatalogueSort;
  limit: number;
  hasActiveFilters: boolean;
  onApply: (values: CatalogueFilterValues) => void;
  onSortChange: (sort: CustomerCatalogueSort) => void;
  onLimitChange: (limit: number) => void;
  onClear: () => void;
}

const isValidPriceInput = (value: string): boolean => {
  if (!value) {
    return true;
  }
  if (!PRICE_PATTERN.test(value)) {
    return false;
  }
  const [integerPart = ""] = value.split(".");
  return (
    integerPart.replace(/^0+(?=\d)/, "").length <= MAX_PRICE_INTEGER_DIGITS
  );
};

const parsePriceToCents = (value: string): bigint | null => {
  if (!isValidPriceInput(value)) {
    return null;
  }
  const [integerPart = "0", fractionPart = ""] = value.split(".");
  const normalizedInt = integerPart.replace(/^0+(?=\d)/, "");
  return BigInt(`${normalizedInt}${fractionPart.padEnd(2, "0")}`);
};

export function validatePriceRange(
  minPrice: string,
  maxPrice: string
): string | null {
  if (!isValidPriceInput(minPrice) || !isValidPriceInput(maxPrice)) {
    return "Prices must be non-negative numbers with up to 2 decimal places.";
  }
  const minCents = parsePriceToCents(minPrice);
  const maxCents = parsePriceToCents(maxPrice);
  if (minCents !== null && maxCents !== null && minCents > maxCents) {
    return "Minimum price must be less than or equal to maximum price.";
  }
  return null;
}

export function StoreProductFilters({
  values,
  categories,
  sort,
  limit,
  hasActiveFilters,
  onApply,
  onSortChange,
  onLimitChange,
  onClear,
}: StoreProductFiltersProps) {
  const [search, setSearch] = useState(values.search);
  const [categoryId, setCategoryId] = useState(values.categoryId);
  const [isFeatured, setIsFeatured] = useState<FeaturedFilter>(values.isFeatured);
  const [minPrice, setMinPrice] = useState(values.minPrice);
  const [maxPrice, setMaxPrice] = useState(values.maxPrice);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedSearch = search.trim().slice(0, MAX_SEARCH_LENGTH);
    const trimmedMin = minPrice.trim();
    const trimmedMax = maxPrice.trim();
    const error = validatePriceRange(trimmedMin, trimmedMax);

    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError(null);
    setSearch(trimmedSearch);
    setMinPrice(trimmedMin);
    setMaxPrice(trimmedMax);
    onApply({
      search: trimmedSearch,
      categoryId,
      isFeatured,
      minPrice: trimmedMin,
      maxPrice: trimmedMax,
    });
  };

  return (
    <div className="space-y-4 rounded-lg border border-border bg-muted/40 p-4 sm:p-5">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Filter store products"
        className="space-y-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5 lg:col-span-2">
            <Label htmlFor="catalogue-search">Search products</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="catalogue-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Name, brand or tag..."
                maxLength={MAX_SEARCH_LENGTH}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="catalogue-category">Category</Label>
            <Select
              id="catalogue-category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="catalogue-featured">Featured</Label>
            <Select
              id="catalogue-featured"
              value={isFeatured}
              onChange={(event) =>
                setIsFeatured(event.target.value as FeaturedFilter)
              }
            >
              <option value="">All</option>
              <option value="true">Featured only</option>
              <option value="false">Not featured</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="catalogue-min-price">Min price</Label>
            <Input
              id="catalogue-min-price"
              inputMode="decimal"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              placeholder="0.00"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="catalogue-max-price">Max price</Label>
            <Input
              id="catalogue-max-price"
              inputMode="decimal"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="0.00"
            />
          </div>

          <div className="flex items-end lg:col-span-2">
            <Button type="submit" className="w-full">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Apply
            </Button>
          </div>
        </div>

        {validationError ? (
          <p role="alert" className="text-sm text-destructive">
            {validationError}
          </p>
        ) : null}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Label htmlFor="catalogue-sort" className="text-xs text-muted-foreground">
              Sort by
            </Label>
            <Select
              id="catalogue-sort"
              value={sort}
              onChange={(event) =>
                onSortChange(event.target.value as CustomerCatalogueSort)
              }
              className="h-8 w-auto py-1 text-xs"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="name_asc">Name: A to Z</option>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="catalogue-limit" className="text-xs text-muted-foreground">
              Per page
            </Label>
            <Select
              id="catalogue-limit"
              value={String(limit)}
              onChange={(event) => onLimitChange(Number(event.target.value))}
              className="h-8 w-auto py-1 text-xs"
            >
              {PAGE_SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {hasActiveFilters ? (
          <Button type="button" variant="outline" size="sm" onClick={onClear}>
            Clear filters
          </Button>
        ) : null}
      </div>
    </div>
  );
}
