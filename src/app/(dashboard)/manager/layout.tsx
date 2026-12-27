import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { STORE_MANAGER_NAV_ITEMS } from "@/components/layout/nav-config";
import { AuthGuard } from "@/features/auth";

export default function StoreManagerLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <AuthGuard allowedRoles={["store_manager"]}>
      <DashboardShell
        title="Store Manager"
        subtitle="Store operations workspace"
        navItems={STORE_MANAGER_NAV_ITEMS}
      >
        {children}
      </DashboardShell>
    </AuthGuard>
  );
}
