"use client";

import Link from "next/link";
import { MapPin, Package, ShoppingCart, User } from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRoleLabel, normalizeSessionUser } from "@/features/auth";
import { useSession } from "@/lib/auth/auth-client";

export default function CustomerAccountPage() {
  const { data: session } = useSession();
  const user = normalizeSessionUser(session?.user);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Account Overview"
        description="Manage your GreenBasket profile, delivery addresses, and orders."
        badge={user ? <Badge variant="soft">{getRoleLabel(user.role)}</Badge> : undefined}
      />

      <Card>
        <CardHeader className="flex flex-row items-center gap-3 space-y-0">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
            <User className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <CardTitle className="text-base">{user?.name ?? "Customer"}</CardTitle>
            <CardDescription>{user?.email}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 border-t border-border pt-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Account ID
            </p>
            <p className="mt-1 font-mono text-xs text-foreground">{user?.id}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Session Status
            </p>
            <p className="mt-1 text-foreground">Authenticated (HTTP-only cookie)</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="space-y-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </span>
            <CardTitle className="text-base">Delivery Addresses</CardTitle>
            <CardDescription>
              Add, update, and set your default delivery location.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/account/addresses"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Manage addresses
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
              <Package className="h-4 w-4" aria-hidden="true" />
            </span>
            <CardTitle className="text-base">Order History</CardTitle>
            <CardDescription>
              Track multi-store orders, statuses, and cancellations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/account/orders"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View orders
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            </span>
            <CardTitle className="text-base">Shopping Cart</CardTitle>
            <CardDescription>
              Review items before validating prices and placing orders.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/cart"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Open cart
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
