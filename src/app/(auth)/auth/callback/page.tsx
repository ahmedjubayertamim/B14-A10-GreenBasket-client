"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useSession } from "@/lib/auth/auth-client";
import {
  canAccessRoute,
  getDefaultRouteForRole,
  getSafeRedirectPath,
  normalizeSessionUser,
} from "@/features/auth";

function OAuthCallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending, error } = useSession();

  useEffect(() => {
    if (isPending) {
      return;
    }

    const urlError = searchParams.get("error");
    if (urlError) {
      router.replace(`/login?error=${encodeURIComponent(urlError)}`);
      return;
    }

    const user = normalizeSessionUser(session?.user);
    if (error || !session || !user) {
      router.replace("/login?error=oauth_failed");
      return;
    }

    if (user.banned) {
      router.replace("/login?error=account_suspended");
      return;
    }

    const safeRedirect = getSafeRedirectPath(searchParams.get("redirect"));
    const destination =
      safeRedirect && canAccessRoute(user.role, safeRedirect)
        ? safeRedirect
        : getDefaultRouteForRole(user.role);

    router.replace(destination);
    router.refresh();
  }, [error, isPending, router, searchParams, session]);

  return (
    <Card className="w-full max-w-md border-border shadow-sm">
      <CardHeader className="items-center text-center">
        <CardTitle className="text-xl">Completing sign-in</CardTitle>
        <CardDescription>
          Please wait while we redirect you to your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center pb-8">
        <Loader2
          className="h-6 w-6 animate-spin text-primary"
          aria-hidden="true"
        />
      </CardContent>
    </Card>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <Card className="w-full max-w-md border-border shadow-sm">
          <CardHeader className="items-center text-center">
            <CardTitle className="text-xl">Completing sign-in</CardTitle>
            <CardDescription>
              Please wait while we redirect you to your account.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pb-8">
            <Loader2
              className="h-6 w-6 animate-spin text-primary"
              aria-hidden="true"
            />
          </CardContent>
        </Card>
      }
    >
      <OAuthCallbackHandler />
    </Suspense>
  );
}
