"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShoppingCart, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  LogoutButton,
  getDefaultRouteForRole,
  getRoleLabel,
  normalizeSessionUser,
} from "@/features/auth";
import { useCart } from "@/hooks/use-cart";
import { useSession } from "@/lib/auth/auth-client";
import { cn } from "@/lib/utils";
import { AccountMenu } from "./account-menu";
import { BrandLogo } from "./brand-logo";
import { STOREFRONT_NAV_ITEMS } from "./nav-config";

export function StorefrontHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const user = normalizeSessionUser(session?.user);
  const isCustomer = user?.role === "customer" && !user.banned;
  const cartHref = isCustomer ? "/cart" : "/login?redirect=%2Fcart";
  const dashboardHref = user ? getDefaultRouteForRole(user.role) : null;
  const { data: cartData } = useCart(isCustomer);
  const cartCount = cartData?.data?.itemCount ?? 0;

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchValue.trim();
    setMobileOpen(false);
    if (query) {
      router.push(`/categories?search=${encodeURIComponent(query)}`);
    } else {
      router.push("/categories");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <BrandLogo href="/" />

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {STOREFRONT_NAV_ITEMS.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary-soft text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            {dashboardHref && (
              <Link
                href={dashboardHref}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  pathname.startsWith(dashboardHref)
                    ? "bg-primary-soft text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {user?.role === "admin"
                  ? "Admin"
                  : user?.role === "store_manager"
                    ? "Manager"
                    : "Account"}
              </Link>
            )}
          </nav>
        </div>

        <form
          onSubmit={handleSearch}
          role="search"
          className="hidden max-w-sm flex-1 items-center md:flex"
        >
          <div className="relative w-full">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search categories..."
              aria-label="Search grocery categories"
              className="h-9 bg-muted pl-9"
            />
          </div>
        </form>

        <div className="flex items-center gap-2">
          <Link
            href={cartHref}
            aria-label={`Shopping cart${cartCount > 0 ? `, ${cartCount} items` : ""}`}
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "relative h-9 w-9"
            )}
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            {cartCount > 0 ? (
              <Badge
                variant="default"
                className="absolute -right-1 -top-1 h-4 min-w-4 justify-center px-1 text-[10px] leading-none"
                aria-hidden="true"
              >
                {cartCount > 99 ? "99+" : cartCount}
              </Badge>
            ) : null}
          </Link>

          <div className="hidden md:block">
            <AccountMenu />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "h-9 w-9 md:hidden"
            )}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4">
            <form onSubmit={handleSearch} role="search" className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search categories..."
                aria-label="Search grocery categories"
                className="bg-muted pl-9"
              />
            </form>

            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {STOREFRONT_NAV_ITEMS.map((item) => {
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary-soft text-accent-foreground"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <Link
                href={cartHref}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
              >
                Shopping Cart
              </Link>
            </nav>

            <Separator />

            {user ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <Badge variant="soft">{getRoleLabel(user.role)}</Badge>
                </div>

                {dashboardHref && (
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Go to dashboard
                  </Link>
                )}

                <LogoutButton size="sm" className="w-full" />
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className={buttonVariants({ variant: "outline" })}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className={buttonVariants({})}
                >
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
