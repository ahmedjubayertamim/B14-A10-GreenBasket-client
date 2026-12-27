import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CUSTOMER_ACCOUNT_NAV_ITEMS } from "@/components/layout/nav-config";
import { AuthGuard } from "@/features/auth";

export default function CustomerAccountLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <AuthGuard allowedRoles={["customer"]}>
      <DashboardShell
        title="My Account"
        subtitle="Customer workspace"
        navItems={CUSTOMER_ACCOUNT_NAV_ITEMS}
        embedded
      >
        {children}
      </DashboardShell>
    </AuthGuard>
  );
}
