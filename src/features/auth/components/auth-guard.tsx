"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert, Ban } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth/auth-client";
import type { UserRole } from "@/types/domain";
import {
  getDefaultRouteForRole,
  getRoleLabel,
  normalizeSessionUser,
} from "../role.utils";
import { LogoutButton } from "./logout-button";

interface AuthGuardProps {
  children: ReactNode;
  allowedRoles?: ReadonlyArray<UserRole>;
}

/**
 * Client-side session & role boundary for dashboard and account views.
 * NOTE: This provides UX protection only. All API routes enforce real
 * authentication and role authorization on the Express backend.
 */
export function AuthGuard({ children, allowedRoles }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending, error } = useSession();

  const user = normalizeSessionUser(session?.user);
  const isUnauthenticated = !isPending && (!session || !user || Boolean(error));

  useEffect(() => {
    if (isUnauthenticated) {
      const target = pathname
        ? `/login?redirect=${encodeURIComponent(pathname)}`
        : "/login";
      router.replace(target);
    }
  }, [isUnauthenticated, pathname, router]);

  if (isPending || isUnauthenticated) {
    return (
      <div
        className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-12"
        aria-busy="true"
        aria-label="Verifying session"
      >
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
        <div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </div>
    );
  }

  if (user?.banned) {
    return (
      <div className="mx-auto flex w-full max-w-md items-center justify-center px-4 py-16">
        <Card className="w-full">
          <CardHeader className="items-center text-center">
            <span className="mb-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <Ban className="h-5 w-5" aria-hidden="true" />
            </span>
            <CardTitle>Account suspended</CardTitle>
            <CardDescription>
              {user.banReason
                ? `Reason: ${user.banReason}`
                : "Your account is currently suspended and cannot access this area."}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex justify-center gap-3">
            <LogoutButton redirectTo="/login" />
            <Link href="/" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Back to home
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    const dashboardHref = getDefaultRouteForRole(user.role);
    const expectedLabel = allowedRoles.map(getRoleLabel).join(" or ");

    return (
      <div className="mx-auto flex w-full max-w-md items-center justify-center px-4 py-16">
        <Card className="w-full">
          <CardHeader className="items-center text-center">
            <span className="mb-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-warning-soft text-warning">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <CardTitle>Access restricted</CardTitle>
            <CardDescription>
              This area requires {expectedLabel} access. You are signed in as{" "}
              <span className="font-medium text-foreground">
                {getRoleLabel(user.role)}
              </span>
              .
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center text-xs text-muted-foreground">
            {user.email}
          </CardContent>
          <CardFooter className="flex flex-wrap justify-center gap-3">
            <Link href={dashboardHref} className={buttonVariants({ size: "sm" })}>
              Go to my dashboard
            </Link>
            <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
              Return home
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (
    allowedRoles?.includes("store_manager") &&
    user?.role === "store_manager" &&
    (user.approvalStatus === "pending" ||
      user.approvalStatus === "rejected" ||
      !user.storeId)
  ) {
    const title =
      user.approvalStatus === "rejected"
        ? "Application not approved"
        : user.approvalStatus === "pending"
          ? "Pending Admin approval"
          : "Store assignment required";
    const description =
      user.approvalStatus === "rejected"
        ? "Your Store Manager application was not approved. Please contact the platform administrator."
        : user.approvalStatus === "pending"
          ? "Your Store Manager account has been created and is waiting for an Admin to approve your account and assign a store."
          : "Your Store Manager account is approved, but no store is currently assigned. Please wait for an Admin to assign your store.";

    return (
      <div className="mx-auto flex w-full max-w-md items-center justify-center px-4 py-16">
        <Card className="w-full">
          <CardHeader className="items-center text-center">
            <span className="mb-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-warning-soft text-warning">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent className="text-center text-xs text-muted-foreground">
            {user.email}
          </CardContent>
          <CardFooter className="flex flex-wrap justify-center gap-3">
            <LogoutButton redirectTo="/login" />
            <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
              Return home
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
