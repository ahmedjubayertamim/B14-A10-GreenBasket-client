"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  FolderTree,
  Home,
  LayoutDashboard,
  MapPin,
  Menu,
  Package,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tags,
  User,
  Users,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  LogoutButton,
  getRoleLabel,
  normalizeSessionUser,
} from "@/features/auth";
import { useSession } from "@/lib/auth/auth-client";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./brand-logo";
import type { NavIconName, NavItem } from "./nav-config";

const ICON_MAP: Record<NavIconName, typeof Home> = {
  home: Home,
  categories: FolderTree,
  cart: ShoppingCart,
  user: User,
  mapPin: MapPin,
  package: Package,
  layoutDashboard: LayoutDashboard,
  store: Store,
  users: Users,
  boxes: Boxes,
  tags: Tags,
  shoppingBag: ShoppingBag,
  shield: Shield,
};

interface DashboardShellProps {
  title: string;
  subtitle?: string;
  navItems: ReadonlyArray<NavItem>;
  embedded?: boolean;
  children: ReactNode;
}

export function DashboardShell({
  title,
  subtitle,
  navItems,
  embedded = false,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = normalizeSessionUser(session?.user);

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label={`${title} navigation`} className="flex flex-col gap-1">
      {navItems.map((item) => {
        const Icon = ICON_MAP[item.icon];
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary-soft text-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div
      className={cn(
        "flex flex-1 bg-muted/50",
        embedded ? "min-h-[calc(100vh-4rem)]" : "min-h-screen"
      )}
    >
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-background lg:flex">
        {!embedded && (
          <div className="flex h-16 items-center border-b border-border px-5">
            <BrandLogo href="/" />
          </div>
        )}

        <div className="flex flex-1 flex-col gap-6 p-4">
          <div className="space-y-1 px-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {title}
            </p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>

          {renderNavLinks()}

          <div className="mt-auto space-y-3">
            <Separator />
            {user && (
              <div className="space-y-1 px-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-medium text-foreground">
                    {user.name}
                  </p>
                  <Badge variant="soft">{getRoleLabel(user.role)}</Badge>
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
            )}
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "w-full justify-start"
              )}
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Back to storefront</span>
            </Link>
            <LogoutButton
              variant="outline"
              size="sm"
              className="w-full justify-start"
            />
          </div>
        </div>
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-foreground/30 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-border bg-background">
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <BrandLogo href="/" />
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                  "h-9 w-9"
                )}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-1 flex-col gap-6 p-4">
              <div className="space-y-1 px-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {title}
                </p>
                {subtitle && (
                  <p className="text-xs text-muted-foreground">{subtitle}</p>
                )}
              </div>
              {renderNavLinks(() => setSidebarOpen(false))}
              <div className="mt-auto space-y-3">
                <Separator />
                <Link
                  href="/"
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "w-full justify-start"
                  )}
                >
                  <Home className="h-4 w-4" aria-hidden="true" />
                  <span>Back to storefront</span>
                </Link>
                <LogoutButton
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                />
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main workspace column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={cn(
            "sticky z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background px-4 sm:px-6 lg:hidden",
            embedded ? "top-16" : "top-0"
          )}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "h-9 w-9"
              )}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="text-sm font-semibold text-foreground">
              {title}
            </span>
          </div>
          {user && <Badge variant="soft">{getRoleLabel(user.role)}</Badge>}
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
