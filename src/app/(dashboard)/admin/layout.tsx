import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ADMIN_NAV_ITEMS } from "@/components/layout/nav-config";
import { AuthGuard } from "@/features/auth";

export default function AdminDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <DashboardShell
        title="Administration"
        subtitle="Platform management"
        navItems={ADMIN_NAV_ITEMS}
      >
        {children}
      </DashboardShell>
    </AuthGuard>
  );
}
