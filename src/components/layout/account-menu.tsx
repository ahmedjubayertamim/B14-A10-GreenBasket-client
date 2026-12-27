"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LayoutDashboard, ShoppingBag, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LogoutButton,
  getDefaultRouteForRole,
  getRoleLabel,
  normalizeSessionUser,
} from "@/features/auth";
import { useSession } from "@/lib/auth/auth-client";
import { cn } from "@/lib/utils";

export function AccountMenu() {
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const user = normalizeSessionUser(session?.user);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  if (isPending) {
    return (
      <div className="flex items-center gap-2">
        <Skeleton className="h-9 w-24 rounded-md" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Sign in
        </Link>
        <Link href="/register" className={buttonVariants({ size: "sm" })}>
          Create account
        </Link>
      </div>
    );
  }

  const dashboardHref = getDefaultRouteForRole(user.role);
  const dashboardLabel =
    user.role === "admin"
      ? "Admin Dashboard"
      : user.role === "store_manager"
        ? "Manager Dashboard"
        : "My Account";

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={cn(
          "inline-flex h-9 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        )}
      >
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary-soft text-primary">
          <User className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span className="hidden max-w-[120px] truncate sm:inline">
          {user.name}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-muted-foreground transition-transform",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 rounded-lg border border-border bg-popover p-2 text-popover-foreground shadow-md"
        >
          <div className="px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-foreground">
                {user.name}
              </p>
              <Badge variant="soft">{getRoleLabel(user.role)}</Badge>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>

          <Separator className="my-1.5" />

          <div className="flex flex-col gap-0.5">
            <Link
              href={dashboardHref}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-foreground hover:bg-muted"
            >
              <LayoutDashboard
                className="h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <span>{dashboardLabel}</span>
            </Link>

            {user.role === "customer" && (
              <Link
                href="/account/orders"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-foreground hover:bg-muted"
              >
                <ShoppingBag
                  className="h-4 w-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <span>My Orders</span>
              </Link>
            )}
          </div>

          <Separator className="my-1.5" />

          <div className="px-1 py-0.5">
            <LogoutButton
              variant="ghost"
              size="sm"
              className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
            />
          </div>
        </div>
      )}
    </div>
  );
}
