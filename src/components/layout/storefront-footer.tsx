"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useApiHealth } from "@/hooks/use-api-health";
import { BrandLogo } from "./brand-logo";

export function StorefrontFooter() {
  const { data: health, isLoading, isError } = useApiHealth();

  const statusBadge = isLoading ? (
    <Badge variant="secondary">Checking API...</Badge>
  ) : isError || !health?.success ? (
    <Badge variant="warning">API Unavailable</Badge>
  ) : (
    <Badge variant="soft">API Connected</Badge>
  );

  return (
    <footer className="mt-auto border-t border-border bg-muted">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <BrandLogo href="/" />
            <p className="text-sm text-muted-foreground">
              Fresh groceries, produce, and daily essentials from trusted local
              stores.
            </p>
            <div>{statusBadge}</div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              Marketplace
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="hover:text-primary transition-colors"
                >
                  Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/stores"
                  className="hover:text-primary transition-colors"
                >
                  Stores
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="hover:text-primary transition-colors"
                >
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Account</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/login"
                  className="hover:text-primary transition-colors"
                >
                  Sign in
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="hover:text-primary transition-colors"
                >
                  Create account
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="hover:text-primary transition-colors"
                >
                  My Account
                </Link>
              </li>
              <li>
                <Link
                  href="/account/orders"
                  className="hover:text-primary transition-colors"
                >
                  Order History
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Portals</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/manager"
                  className="hover:text-primary transition-colors"
                >
                  Store Manager
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="hover:text-primary transition-colors"
                >
                  Administration
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-2 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; 2026 GreenBasket. All rights reserved.</p>
          <p>Fresh Grocery Marketplace</p>
        </div>
      </div>
    </footer>
  );
}
