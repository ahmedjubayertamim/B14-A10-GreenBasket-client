"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { StatusCard } from "@/components/common/status-card";
import { buttonVariants } from "@/components/ui/button";
import { AuthGuard } from "@/features/auth";

export default function CartPage() {
  return (
    <AuthGuard allowedRoles={["customer"]}>
      <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader
          title="Shopping Cart"
          description="Your multi-store grocery basket protected by your customer session."
        />

        <StatusCard
          icon={<ShoppingCart className="h-5 w-5" aria-hidden="true" />}
          title="Cart management coming next"
          description="Authentication and customer role protection are active. Cart items, quantity controls, and checkout will be connected to /api/cart and /api/orders in the next frontend phase."
          actions={
            <>
              <Link href="/categories" className={buttonVariants({ size: "sm" })}>
                Browse categories
              </Link>
              <Link
                href="/account"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Go to my account
              </Link>
            </>
          }
        />
      </div>
    </AuthGuard>
  );
}
