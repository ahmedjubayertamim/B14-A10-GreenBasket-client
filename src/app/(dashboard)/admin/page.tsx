"use client";

import {
  Boxes,
  ClipboardList,
  FolderTree,
  Store,
  Users,
} from "lucide-react";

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

const ADMIN_MODULES = [
  {
    icon: Store,
    title: "Stores",
    endpoint: "/api/stores",
    description: "Create, update, and manage GreenBasket store locations.",
  },
  {
    icon: Users,
    title: "Store Managers & Customers",
    endpoint: "/api/store-managers · /api/customers",
    description: "Assign managers to stores and moderate customer accounts.",
  },
  {
    icon: FolderTree,
    title: "Categories",
    endpoint: "/api/admin/categories",
    description: "Manage active and inactive grocery categories safely.",
  },
  {
    icon: Boxes,
    title: "Global Products",
    endpoint: "/api/products",
    description: "Maintain the master catalogue across all stores.",
  },
  {
    icon: ClipboardList,
    title: "Orders",
    endpoint: "/api/orders",
    description: "Oversee multi-store orders, statuses, and cancellations.",
  },
];

export default function AdminDashboardPage() {
  const { data: session } = useSession();
  const user = normalizeSessionUser(session?.user);
  const { data: health, isError } = useApiHealth();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Dashboard"
        description="Central workspace for managing GreenBasket platform operations."
        badge={user ? <Badge variant="soft">{getRoleLabel(user.role)}</Badge> : undefined}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Platform Status</CardTitle>
          <CardDescription>
            Authenticated session and live backend API health check.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3 text-sm">
          {isError || !health?.success ? (
            <Badge variant="warning">API Unavailable</Badge>
          ) : (
            <Badge variant="soft">API Connected</Badge>
          )}
          <span className="text-muted-foreground">
            Database:{" "}
            <strong className="text-foreground">
              {health?.database ?? "unknown"}
            </strong>
          </span>
          <span className="text-muted-foreground">
            Signed in as <strong className="text-foreground">{user?.email}</strong>
          </span>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ADMIN_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Card key={mod.title}>
              <CardHeader className="space-y-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <CardTitle className="text-base">{mod.title}</CardTitle>
                <CardDescription>{mod.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <p className="font-mono text-xs text-muted-foreground">
                  {mod.endpoint}
                </p>
                <Badge variant="outline" className="w-fit">
                  Ready for next phase
                </Badge>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
