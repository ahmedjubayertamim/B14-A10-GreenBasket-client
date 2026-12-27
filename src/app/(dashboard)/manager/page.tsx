"use client";

import { Boxes, ClipboardList, Store, AlertTriangle } from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRoleLabel, normalizeSessionUser } from "@/features/auth";
import { useApiHealth } from "@/hooks/use-api-health";
import { useSession } from "@/lib/auth/auth-client";

export default function StoreManagerDashboardPage() {
  const { data: session } = useSession();
  const user = normalizeSessionUser(session?.user);
  const { data: health, isError } = useApiHealth();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Store Manager Dashboard"
        description="Manage your assigned store catalogue, inventory, and orders."
        badge={user ? <Badge variant="soft">{getRoleLabel(user.role)}</Badge> : undefined}
      />

      {user && !user.storeId && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-warning"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            No store is currently assigned to your account. Contact an
            administrator to assign a store before managing products or orders.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="space-y-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary-soft text-primary">
              <Store className="h-4 w-4" aria-hidden="true" />
            </span>
            <CardTitle className="text-base">Assigned Store</CardTitle>
            <CardDescription>
              {user?.storeId
                ? "Bound to your authenticated session"
                : "Pending assignment"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-xs text-foreground">
              {user?.storeId ?? "Unassigned"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
              <Boxes className="h-4 w-4" aria-hidden="true" />
            </span>
            <CardTitle className="text-base">Store Products</CardTitle>
            <CardDescription>
              Pricing, stock, and availability management via /api/store-products.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="outline">Ready for next phase</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
            </span>
            <CardTitle className="text-base">Store Orders</CardTitle>
            <CardDescription>
              Isolated store order lifecycle via /api/orders/store.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="outline">Ready for next phase</Badge>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">System Connection</CardTitle>
          <CardDescription>
            Live status from backend health endpoint (/api/health).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3 text-sm">
          {isError || !health?.success ? (
            <Badge variant="warning">API Unavailable</Badge>
          ) : (
            <Badge variant="soft">API Connected</Badge>
          )}
          <span className="text-muted-foreground">
            Signed in as <strong className="text-foreground">{user?.email}</strong>
          </span>
        </CardContent>
      </Card>
    </div>
  );
}
