import Link from "next/link";
import { Package, Star } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { PublicStoreProduct } from "@/types/domain";

interface StoreProductCardProps {
  storeId: string;
  item: PublicStoreProduct;
}

export function StoreProductCard({ storeId, item }: StoreProductCardProps) {
  const product = item.product;
  const name = product?.name ?? "Product details unavailable";
  const image = product?.images?.[0];
  const imageUrl = image?.url;
  const inStock = item.inStock;
  const productHref = `/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(item.productId)}`;

  return (
    <Link
      href={productHref}
      className="group block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="flex h-full flex-col overflow-hidden group-hover:border-primary/50">
        <div className="relative flex h-40 items-center justify-center border-b border-border bg-muted/60">
          {imageUrl ? (
            // Product images come from arbitrary admin-configured external URLs.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={image?.alt || name}
              className="h-full w-full object-cover"
            />
          ) : (
            <Package
              className="h-10 w-10 text-primary/60"
              aria-hidden="true"
            />
          )}
          {item.isFeatured ? (
            <Badge
              variant="default"
              className="absolute left-3 top-3 gap-1 shadow-xs"
            >
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              Featured
            </Badge>
          ) : null}
        </div>

        <CardHeader className="space-y-1.5 p-4">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base leading-snug">{name}</CardTitle>
            {item.category ? (
              <Badge variant="outline" className="shrink-0 text-[11px]">
                {item.category.name}
              </Badge>
            ) : null}
          </div>
          {product?.brand ? (
            <CardDescription className="text-xs font-medium text-foreground/70">
              {product.brand}
              {product.unit ? ` · per ${product.unit}` : ""}
            </CardDescription>
          ) : product?.unit ? (
            <CardDescription className="text-xs">
              per {product.unit}
            </CardDescription>
          ) : null}
          {product?.description ? (
            <CardDescription className="line-clamp-2 text-sm">
              {product.description}
            </CardDescription>
          ) : null}
        </CardHeader>

        <CardContent className="mt-auto flex items-center justify-between gap-2 px-4 pb-4 pt-0">
          <span className="text-base font-semibold text-foreground">
            {formatCurrency(item.sellingPrice)}
          </span>
          <Badge variant={inStock ? "soft" : "secondary"}>
            {inStock ? "In stock" : "Out of stock"}
          </Badge>
        </CardContent>
      </Card>
    </Link>
  );
}

export function StoreProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card" aria-hidden="true">
      <div className="h-40 animate-pulse bg-secondary" />
      <div className="space-y-2 p-4">
        <div className="h-5 w-3/4 animate-pulse rounded-md bg-secondary" />
        <div className="h-4 w-1/2 animate-pulse rounded-md bg-secondary" />
        <div className="h-4 w-full animate-pulse rounded-md bg-secondary" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-5 w-20 animate-pulse rounded-md bg-secondary" />
          <div className="h-5 w-20 animate-pulse rounded-full bg-secondary" />
        </div>
      </div>
    </div>
  );
}
