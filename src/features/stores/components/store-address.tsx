import { MapPin } from "lucide-react";

import { cn } from "@/lib/utils";
import type { StoreAddress as StoreAddressType } from "@/types/domain";

export function formatStoreAddress(address: StoreAddressType): string {
  return [
    address.street,
    address.city,
    address.district,
    address.postalCode,
    address.country,
  ]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(", ");
}

interface StoreAddressLineProps {
  address: StoreAddressType;
  className?: string;
}

export function StoreAddressLine({
  address,
  className,
}: StoreAddressLineProps) {
  return (
    <p
      className={cn(
        "flex items-start gap-2 text-sm text-muted-foreground",
        className
      )}
    >
      <MapPin
        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
        aria-hidden="true"
      />
      <span>{formatStoreAddress(address)}</span>
    </p>
  );
}
