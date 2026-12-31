"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Package, SearchX, Store as StoreIcon } from "lucide-react";

import { StatusCard } from "@/components/common/status-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { usePublicStore } from "@/hooks/use-stores";
import type { PublicStore } from "@/types/domain";
import { StoreAddressLine } from "./store-address";
import { StoreLogo } from "./store-logo";

interface StoreDetailsViewProps {
  storeId: string;
}

function StoreDetailsContent({ store }: { store: PublicStore }) {
  const productsHref = `/stores/${encodeURIComponent(store._id)}/products`;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/stores"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>All stores</span>
      </Link>

      <Card className="overflow-hidden">
        {store.coverImageUrl ? (
          <div className="relative aspect-[3/1] w-full overflow-hidden border-b border-border bg-muted">
            <Image
              src={store.coverImageUrl}
              alt={`${store.name} cover banner`}
              fill
              unoptimized
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        ) : null}
        <CardHeader className="space-y-5 p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <StoreLogo
              name={store.name}
              logo={store.logo}
              className="h-20 w-20 rounded-xl"
              iconClassName="h-8 w-8"
            />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                  {store.name}
                </h1>
                <Badge variant="soft">Active store</Badge>
              </div>
              {store.description ? (
                <CardDescription className="text-sm">
                  {store.description}
                </CardDescription>
              ) : null}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">Address</h2>
            <StoreAddressLine address={store.address} />
          </div>

          <Link
            href={productsHref}
            className={buttonVariants({ size: "lg" })}
          >
            <Package className="h-4 w-4" aria-hidden="true" />
            <span>Browse store products</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

export function StoreDetailsView({ storeId }: StoreDetailsViewProps) {
  const { data, isPending, isError, error, refetch } = usePublicStore(storeId);

  if (isPending) {
    return <StoreDetailsSkeleton />;
  }

  if (isError) {
    const status = error instanceof ApiError ? error.status : undefined;

    if (status === 404 || status === 400) {
      return (
        <div className="mx-auto w-full max-w-2xl px-4 py-14 sm:px-6">
          <StatusCard
            icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
            title="Store not found"
            description="This store may be unavailable, inactive, or the link may be incorrect."
            actions={
              <Link href="/stores" className={buttonVariants({ size: "sm" })}>
                Browse stores
              </Link>
            }
          />
        </div>
      );
    }

    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-14 sm:px-6">
        <StatusCard
          icon={<StoreIcon className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load store"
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
      </div>
    );
  }

  if (!data?.data) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-14 sm:px-6">
        <StatusCard
          icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
          title="Store not found"
          description="This store is currently unavailable."
          actions={
            <Link href="/stores" className={buttonVariants({ size: "sm" })}>
              Browse stores
            </Link>
          }
        />
      </div>
    );
  }

  return <StoreDetailsContent store={data.data} />;
}

export function StoreDetailsSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-4xl space-y-8 px-4 py-10 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Loading store details"
    >
      <Skeleton className="h-5 w-24" />
      <div className="space-y-6 rounded-lg border border-border p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Skeleton className="h-20 w-20 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-60 max-w-full" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton className="h-11 w-56" />
      </div>
    </div>
  );
}
