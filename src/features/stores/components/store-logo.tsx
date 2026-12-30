import { Store as StoreIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface StoreLogoProps {
  name: string;
  logo?: string;
  className?: string;
  iconClassName?: string;
}

export function StoreLogo({
  name,
  logo,
  className,
  iconClassName,
}: StoreLogoProps) {
  return (
    <div
      className={cn(
        "flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-primary-soft",
        className
      )}
    >
      {logo ? (
        // Store logos come from arbitrary admin-configured external URLs.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logo}
          alt={`${name} logo`}
          className="h-full w-full object-cover"
        />
      ) : (
        <StoreIcon
          className={cn("h-6 w-6 text-primary", iconClassName)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
