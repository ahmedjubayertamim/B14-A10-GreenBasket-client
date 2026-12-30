import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PublicStore } from "@/types/domain";
import { StoreAddressLine } from "./store-address";
import { StoreLogo } from "./store-logo";

interface StoreCardProps {
  store: PublicStore;
}

export function StoreCard({ store }: StoreCardProps) {
  return (
    <Link
      href={`/stores/${encodeURIComponent(store._id)}`}
      className="group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="h-full transition-colors group-hover:border-primary/50 group-hover:bg-primary-soft/30">
        <CardHeader className="space-y-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <StoreLogo name={store.name} logo={store.logo} />
            <Badge variant="soft">{store.address.city}</Badge>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-base">{store.name}</CardTitle>
            {store.description ? (
              <CardDescription className="line-clamp-2">
                {store.description}
              </CardDescription>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-3">
          <StoreAddressLine address={store.address} />
        </CardContent>
        <CardFooter className="px-5 pb-5 pt-0">
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
            View store
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}

export function StoreCardSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-card p-5" aria-hidden="true">
      <div className="flex items-start justify-between gap-3">
        <div className="h-14 w-14 rounded-lg bg-secondary animate-pulse" />
        <div className="h-5 w-16 rounded-full bg-secondary animate-pulse" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-5 w-2/3 rounded-md bg-secondary animate-pulse" />
        <div className="h-4 w-full rounded-md bg-secondary animate-pulse" />
        <div className="h-4 w-4/5 rounded-md bg-secondary animate-pulse" />
      </div>
      <div className="mt-4 h-4 w-3/4 rounded-md bg-secondary animate-pulse" />
      <div className="mt-4 h-4 w-20 rounded-md bg-secondary animate-pulse" />
    </div>
  );
}
