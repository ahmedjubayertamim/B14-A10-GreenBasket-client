"use client";

import Link from "next/link";
import {
  ArrowRight,
  FolderTree,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicCategories } from "@/hooks/use-categories";
import { useSession } from "@/lib/auth/auth-client";
import { getDefaultRouteForRole, normalizeSessionUser } from "@/features/auth";
import { AllProductsSection } from "@/features/products/components/all-products-section";

const HIGHLIGHTS = [
  {
    icon: Store,
    title: "Multi-store marketplace",
    description:
      "Shop across verified local grocery stores with store-specific pricing and availability.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted checkout",
    description:
      "Server-verified pricing, exact decimal totals, and protected customer sessions.",
  },
  {
    icon: Truck,
    title: "Flexible delivery",
    description:
      "Manage multiple delivery addresses and track every store order from your account.",
  },
];

export default function HomePage() {
  const { data: session } = useSession();
  const user = normalizeSessionUser(session?.user);
  const { data, isLoading, isError } = usePublicCategories({ limit: 8 });
  const categories = data?.data ?? [];
  const isCustomer = user?.role === "customer";

  return (
    <div className="flex flex-col">
      {/* When a customer logs in, show all products right at the start */}
      {isCustomer ? (
        <>
          <section className="border-b border-border bg-primary-soft/50">
            <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-primary">
                  Welcome back, {user.name}
                </p>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                  Explore all available products
                </h1>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/stores"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Browse stores
                </Link>
                <Link
                  href="/account"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  My account
                </Link>
              </div>
            </div>
          </section>

          <AllProductsSection
            title="All Products"
            description="Every active product across our marketplace with store availability shown underneath."
          />
        </>
      ) : (
        /* Guest / Admin / Manager Hero section */
        <section className="border-b border-border bg-primary-soft/60">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <Badge variant="soft">Fresh Grocery Marketplace</Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Fresh groceries delivered from trusted local stores.
            </h1>
            <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
              Browse active grocery categories, manage your basket across
              multiple stores, and place orders with transparent pricing.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/categories"
                className={buttonVariants({ size: "lg" })}
              >
                <span>Browse categories</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/stores"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <span>Browse stores</span>
              </Link>
              {user ? (
                <Link
                  href={getDefaultRouteForRole(user.role)}
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  Open dashboard
                </Link>
              ) : (
                <Link
                  href="/register"
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  Create account
                </Link>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            {HIGHLIGHTS.slice(0, 2).map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="bg-background">
                  <CardHeader className="space-y-2 p-5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary-soft text-primary">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-base">{item.title}</CardTitle>
                    <CardDescription>{item.description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
            <Card className="bg-background sm:col-span-2">
              <CardHeader className="space-y-2 p-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary-soft text-primary">
                  <Truck className="h-4 w-4" aria-hidden="true" />
                </span>
                <CardTitle className="text-base">
                  {HIGHLIGHTS[2].title}
                </CardTitle>
                <CardDescription>{HIGHLIGHTS[2].description}</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>
      )}

      {/* For guests / non-customers, also show all products below the hero */}
      {!isCustomer ? (
        <AllProductsSection
          title="All Products"
          description="Every active product across our marketplace with store availability shown underneath."
        />
      ) : null}

      {/* Live categories preview from backend GET /api/categories */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Shop by category
            </h2>
            <p className="text-sm text-muted-foreground">
              Active categories loaded directly from the GreenBasket API.
            </p>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
          >
            <span>View all categories</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 w-full rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <Card className="bg-muted/50">
            <CardHeader className="p-6 text-center">
              <CardTitle className="text-base">
                Categories are temporarily unavailable
              </CardTitle>
              <CardDescription>
                Make sure the GreenBasket API server is running and reachable at
                the configured API URL.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : categories.length === 0 ? (
          <Card className="bg-muted/50">
            <CardHeader className="p-6 text-center">
              <CardTitle className="text-base">No active categories yet</CardTitle>
              <CardDescription>
                Once an administrator publishes active categories, they will
                appear here automatically.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category._id}
                href={`/categories?search=${encodeURIComponent(category.name)}`}
                className="group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
              >
                <Card className="h-full transition-colors group-hover:border-primary/50 group-hover:bg-primary-soft/30">
                  <CardHeader className="space-y-2 p-5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
                      <FolderTree className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-base">{category.name}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {category.description || `Explore ${category.name} essentials.`}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
