import Link from "next/link";
import { Compass } from "lucide-react";

import { StatusCard } from "@/components/common/status-card";
import { BrandLogo } from "@/components/layout/brand-logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 px-4 py-12">
      <div className="mb-8">
        <BrandLogo href="/" />
      </div>
      <StatusCard
        className="w-full max-w-md"
        icon={<Compass className="h-5 w-5" aria-hidden="true" />}
        title="Page not found"
        description="The page you are looking for does not exist or may have been moved."
        actions={
          <>
            <Link href="/" className={buttonVariants({ size: "sm" })}>
              Back to home
            </Link>
            <Link
              href="/categories"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Browse categories
            </Link>
          </>
        }
      />
    </div>
  );
}
