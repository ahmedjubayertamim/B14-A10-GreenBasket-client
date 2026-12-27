import type { ReactNode } from "react";
import Link from "next/link";

import { BrandLogo } from "@/components/layout/brand-logo";

export default function AuthLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo href="/" />
          <Link
            href="/"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Back to marketplace
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        {children}
      </main>

      <footer className="border-t border-border bg-background py-5 text-center text-xs text-muted-foreground">
        &copy; 2026 GreenBasket. Secure cookie-based authentication.
      </footer>
    </div>
  );
}
