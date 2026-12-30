"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Store as StoreIcon } from "lucide-react";

import { Pagination } from "@/components/common/pagination";
import { PageHeader } from "@/components/common/page-header";
import { StatusCard } from "@/components/common/status-card";
import {
  StoreCard,
  StoreCardSkeleton,
} from "@/features/stores/components/store-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicStores } from "@/hooks/use-stores";

const PAGE_SIZE = 12;
const MAX_SEARCH_LENGTH = 100;

const normalizeSearch = (value: string | null): string =>
  (value ?? "").trim().slice(0, MAX_SEARCH_LENGTH);

const parsePage = (value: string | null): number => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0
    ? Math.min(parsed, 1000)
    : 1;
};

const buildStoresHref = (search: string, page: number): string => {
  const params = new URLSearchParams();
  if (search) {
    params.set("search", search);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const query = params.toString();
  return query ? `/stores?${query}` : "/stores";
};

function StoreSearchForm({
  search,
  onSubmit,
}: {
  search: string;
  onSubmit: (value: string) => void;
}) {
  const [inputValue, setInputValue] = useState(search);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = normalizeSearch(inputValue);
    setInputValue(normalized);
    onSubmit(normalized);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-w-md items-center gap-2"
      role="search"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          placeholder="Search by store name or city..."
          aria-label="Search stores by name or city"
          maxLength={MAX_SEARCH_LENGTH}
          className="pl-9"
        />
      </div>
      <Button type="submit" size="default">
        Search
      </Button>
    </form>
  );
}

function StoresContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeSearch = normalizeSearch(searchParams.get("search"));
  const activePage = parsePage(searchParams.get("page"));

  const { data, isPending, isError, error, refetch } = usePublicStores({
    search: activeSearch || undefined,
    page: activePage,
    limit: PAGE_SIZE,
  });

  const stores = data?.data ?? [];
  const pagination = data?.pagination;

  const navigate = (search: string, page: number) => {
    router.push(buildStoresHref(search, page));
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        title="Local Stores"
        description="Discover active grocery stores available on GreenBasket."
        badge={
          pagination ? (
            <Badge variant="soft">{pagination.total} active</Badge>
          ) : undefined
        }
      />

      {/* Key resets the input when the URL search changes (e.g. back/forward). */}
      <StoreSearchForm
        key={activeSearch}
        search={activeSearch}
        onSubmit={(search) => navigate(search, 1)}
      />

      {isPending ? (
        <div className="space-y-6">
          <Skeleton className="h-5 w-40" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <StoreCardSkeleton key={idx} />
            ))}
          </div>
        </div>
      ) : isError ? (
        <StatusCard
          icon={<StoreIcon className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load stores"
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
      ) : stores.length === 0 ? (
        <StatusCard
          icon={<StoreIcon className="h-5 w-5" aria-hidden="true" />}
          title={activeSearch ? "No matching stores" : "No stores found"}
          description={
            activeSearch
              ? `No active stores matched "${activeSearch}".`
              : "No active stores are published yet."
          }
          actions={
            activeSearch ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("", 1)}
              >
                Clear search
              </Button>
            ) : (
              <Link href="/categories" className={buttonVariants({ variant: "outline", size: "sm" })}>
                Browse categories
              </Link>
            )
          }
        />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => (
              <StoreCard key={store._id} store={store} />
            ))}
          </div>

          {pagination ? (
            <div className="space-y-4">
              <p className="text-center text-sm text-muted-foreground">
                Page {pagination.page} of {Math.max(1, pagination.totalPages)}{" "}
                &middot; {pagination.total} stores
              </p>
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                ariaLabel="Store pagination"
                onPageChange={(nextPage) => navigate(activeSearch, nextPage)}
              />
            </div>
          ) : null}
        </div>
      )}

    </div>
  );
}

export default function StoresPage() {
  return (
    <Suspense
      fallback={
        <div
          className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8"
          aria-busy="true"
          aria-label="Loading stores"
        >
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-full max-w-md" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <StoreCardSkeleton key={idx} />
            ))}
          </div>
        </div>
      }
    >
      <StoresContent />
    </Suspense>
  );
}
