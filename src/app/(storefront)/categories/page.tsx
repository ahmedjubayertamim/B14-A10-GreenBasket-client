"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FolderTree, Search } from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { StatusCard } from "@/components/common/status-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicCategories } from "@/hooks/use-categories";

function CategoriesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeSearch = searchParams.get("search") ?? "";
  const [inputValue, setInputValue] = useState(activeSearch);

  const { data, isLoading, isError, refetch } = usePublicCategories({
    search: activeSearch || undefined,
    limit: 24,
  });

  const categories = data?.data ?? [];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = inputValue.trim();
    router.push(
      trimmed
        ? `/categories?search=${encodeURIComponent(trimmed)}`
        : "/categories"
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        title="Grocery Categories"
        description="Browse active categories available across GreenBasket stores."
        badge={
          data?.pagination ? (
            <Badge variant="soft">{data.pagination.total} active</Badge>
          ) : undefined
        }
      />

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
            placeholder="Filter categories..."
            aria-label="Filter categories"
            className="pl-9"
          />
        </div>
        <Button type="submit" size="default">
          Search
        </Button>
      </form>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <StatusCard
          icon={<FolderTree className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load categories"
          description="We could not reach the GreenBasket API server right now."
          actions={
            <Button size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          }
        />
      ) : categories.length === 0 ? (
        <StatusCard
          icon={<FolderTree className="h-5 w-5" aria-hidden="true" />}
          title={activeSearch ? "No matching categories" : "No categories found"}
          description={
            activeSearch
              ? `No active categories matched "${activeSearch}".`
              : "No active categories are published yet."
          }
          actions={
            activeSearch ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setInputValue("");
                  router.push("/categories");
                }}
              >
                Clear search
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Card key={category._id} className="h-full">
              <CardHeader className="space-y-2 p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary-soft text-primary">
                    <FolderTree className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <Badge variant="outline" className="text-[11px]">
                    {category.slug}
                  </Badge>
                </div>
                <CardTitle className="text-base">{category.name}</CardTitle>
                <CardDescription>
                  {category.description || "Fresh groceries and daily essentials."}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="h-8 w-56" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 w-full rounded-lg" />
            ))}
          </div>
        </div>
      }
    >
      <CategoriesContent />
    </Suspense>
  );
}
