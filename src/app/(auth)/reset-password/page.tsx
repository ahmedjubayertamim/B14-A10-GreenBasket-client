import { Suspense } from "react";
import type { Metadata } from "next";

import { Skeleton } from "@/components/ui/skeleton";
import { ResetPasswordForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Choose a new password for your GreenBasket account.",
};

function ResetPasswordFallback() {
  return (
    <div className="w-full max-w-md space-y-4 rounded-lg border border-border bg-card p-6 shadow-sm">
      <Skeleton className="h-7 w-52" />
      <Skeleton className="h-4 w-72 max-w-full" />
      <div className="space-y-3 pt-2">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordFallback />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
