"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ExternalLink,
  Info,
  MapPin,
  Store as StoreIcon,
  User,
} from "lucide-react";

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
import { Skeleton } from "@/components/ui/skeleton";
import { formatStoreAddress } from "@/features/stores/components/store-address";
import { StoreLogo } from "@/features/stores/components/store-logo";
import { useStoreManagerProfile } from "@/hooks/use-store-manager";
import { usePublicStore } from "@/hooks/use-stores";
import { formatDate } from "@/lib/format";

export function ManagerStoreProfileView() {
  const {
    data: managerRes,
    isPending: isManagerPending,
    isError: isManagerError,
    error: managerError,
    refetch: refetchManager,
  } = useStoreManagerProfile(true);

  const manager = managerRes?.data;
  const storeId = manager?.storeId ?? "";

  const {
    data: storeRes,
    isPending: isStorePending,
    isError: isStoreError,
    error: storeError,
  } = usePublicStore(storeId);

  if (isManagerPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-64 w-full rounded-lg" />
        <Skeleton className="h-44 w-full rounded-lg" />
      </div>
    );
  }

  if (isManagerError || !manager) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Store Profile"
          description="View your assigned store information and manager account."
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
          title="Store Profile"
          description="View your assigned store information and manager account."
        />
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="No store assigned"
          description="Your account is not currently linked to a store. Please ask an administrator to assign one."
        />
      </div>
    );
  }

  const store = storeRes?.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Store Profile"
        description="Assigned store details and status."
        badge={
          store ? (
            <Badge variant="soft" className="capitalize">
              {store.status}
            </Badge>
          ) : isStoreError ? (
            <Badge variant="warning">Unavailable</Badge>
          ) : undefined
        }
        actions={
          store ? (
            <Link
              href={`/stores/${encodeURIComponent(store._id)}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View public storefront
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : undefined
        }
      />

      {/* Explicit read-only notice matching backend permissions */}
      <div
        role="note"
        className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/60 px-4 py-3 text-sm text-muted-foreground"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <p>
          Store profile editing and internal store contact fields (email and
          phone) are restricted to <strong className="text-foreground">Admin</strong>{" "}
          accounts in the current backend API (
          <code className="rounded bg-background px-1 py-0.5 text-xs">
            PATCH /api/stores/:id
          </code>{" "}
          requires admin role). Contact an administrator to update store details
          or status.
        </p>
      </div>

      {/* Store details card */}
      <Card>
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <StoreIcon className="h-4 w-4 text-primary" aria-hidden="true" />
            Assigned Store Information
          </CardTitle>
          <CardDescription>
            Loaded from the public store record for your assigned store.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5">
          {isStorePending ? (
            <div className="space-y-4">
              <Skeleton className="h-16 w-64" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : isStoreError || !store ? (
            <div className="flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-warning">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-medium">Store details unavailable</p>
                <p className="mt-1 text-xs">
                  {storeError instanceof Error
                    ? storeError.message
                    : "This store may currently be inactive or suspended."}
                </p>
                <p className="mt-2 font-mono text-xs text-foreground">
                  Store ID: {storeId}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <StoreLogo
                  name={store.name}
                  logo={store.logo}
                  className="h-16 w-16"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold text-foreground">
                      {store.name}
                    </h2>
                    <Badge variant="soft" className="capitalize">
                      {store.status}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs text-muted-foreground">
                    Slug: {store.slug}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    ID: {store._id}
                  </p>
                </div>
              </div>

              {store.description && (
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Description
                  </p>
                  <p className="text-sm leading-relaxed text-foreground">
                    {store.description}
                  </p>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1 rounded-lg border border-border bg-muted/30 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Store Address
                  </p>
                  <p className="text-sm text-foreground">
                    {formatStoreAddress(store.address)}
                  </p>
                </div>

                <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-4 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Created</span>
                    <span className="text-foreground">
                      {formatDate(store.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Last updated</span>
                    <span className="text-foreground">
                      {formatDate(store.updatedAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Manager account card */}
      <Card>
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4 text-primary" aria-hidden="true" />
            Manager Account
          </CardTitle>
          <CardDescription>
            Loaded from your authenticated profile (/api/store-managers/me).
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 p-5 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Name
            </p>
            <p className="mt-1 font-medium text-foreground">{manager.name}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Email
            </p>
            <p className="mt-1 text-foreground">{manager.email}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Account Status
            </p>
            <div className="mt-1">
              <Badge
                variant={manager.status === "active" ? "soft" : "destructive"}
                className="capitalize"
              >
                {manager.status}
              </Badge>
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Role
            </p>
            <p className="mt-1 text-foreground">Store Manager</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
