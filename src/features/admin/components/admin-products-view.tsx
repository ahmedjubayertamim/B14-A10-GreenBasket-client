"use client";

import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  Plus,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { ImageUpload } from "@/components/common/image-upload";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { StatusCard } from "@/components/common/status-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  PRODUCT_UNIT_OPTIONS,
  productFormSchema,
  type ProductFormValues,
} from "@/features/admin/admin.schema";
import {
  useAdminCategories,
  useAdminProducts,
  useCreateProduct,
} from "@/hooks/use-admin";
import { formatCurrency } from "@/lib/format";
import type {
  Product,
  ProductImage,
  ProductUnit,
  UploadedImageResult,
} from "@/types/domain";

const PAGE_SIZE = 10;

function productStatusBadge(status: Product["status"]) {
  switch (status) {
    case "active":
      return "soft" as const;
    case "archived":
      return "warning" as const;
    case "inactive":
    default:
      return "secondary" as const;
  }
}

export function AdminProductsView() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [unit, setUnit] = useState<"" | ProductUnit>("");
  const [status, setStatus] = useState<"" | Product["status"]>("");
  const [brandInput, setBrandInput] = useState("");
  const [appliedBrand, setAppliedBrand] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<UploadedImageResult[]>(
    []
  );

  const productsQuery = useAdminProducts({
    page,
    limit: PAGE_SIZE,
    search: appliedSearch || undefined,
    categoryId: categoryId || undefined,
    unit: unit || undefined,
    status: status || undefined,
    brand: appliedBrand || undefined,
  });

  const allCategoriesQuery = useAdminCategories({ page: 1, limit: 100 });
  const activeCategories = useMemo(
    () =>
      (allCategoriesQuery.data?.data ?? []).filter(
        (cat) => cat.status === "active"
      ),
    [allCategoriesQuery.data?.data]
  );

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of allCategoriesQuery.data?.data ?? []) {
      map.set(cat._id, cat.name);
    }
    return map;
  }, [allCategoriesQuery.data?.data]);

  const createProduct = useCreateProduct();

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      sku: "",
      brand: "",
      description: "",
      categoryId: "",
      unit: "piece",
      unitPrice: "",
      status: "active",
    },
  });

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setAppliedBrand(brandInput.trim());
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setAppliedSearch("");
    setBrandInput("");
    setAppliedBrand("");
    setCategoryId("");
    setUnit("");
    setStatus("");
    setPage(1);
  };

  const onSubmitCreate = (values: ProductFormValues) => {
    const images: ProductImage[] = uploadedImages.map((img) => ({
      url: img.displayUrl || img.url,
      publicId: img.id,
      ...(img.width ? { width: img.width } : {}),
      ...(img.height ? { height: img.height } : {}),
    }));

    createProduct.mutate(
      {
        name: values.name,
        slug: values.slug,
        sku: values.sku,
        ...(values.brand ? { brand: values.brand } : {}),
        ...(values.description ? { description: values.description } : {}),
        categoryId: values.categoryId,
        unit: values.unit,
        ...(values.unitPrice ? { unitPrice: values.unitPrice } : {}),
        ...(images.length > 0 ? { images } : {}),
        status: values.status,
      },
      {
        onSuccess: (res) => {
          toast.success(`Product "${res.data.name}" created.`);
          form.reset();
          setUploadedImages([]);
          setShowCreate(false);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Failed to create product."
          );
        },
      }
    );
  };

  const products = productsQuery.data?.data ?? [];
  const pagination = productsQuery.data?.pagination;
  const totalCount = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Global Products"
        description="Manage the master product catalogue and assign products to stores."
        badge={
          <Badge variant="outline">
            {totalCount} {totalCount === 1 ? "product" : "products"}
          </Badge>
        }
        actions={
          <Button
            type="button"
            size="sm"
            variant={showCreate ? "outline" : "default"}
            onClick={() => setShowCreate((prev) => !prev)}
          >
            {showCreate ? (
              <>
                <X className="h-4 w-4" aria-hidden="true" />
                Cancel
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create product
              </>
            )}
          </Button>
        }
      />

      {showCreate && (
        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Create Global Product</CardTitle>
            <CardDescription>
              Creates via POST /api/products. Assign to stores from the product
              detail page.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form
              onSubmit={form.handleSubmit(onSubmitCreate)}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="space-y-1.5">
                <Label htmlFor="prod-name">Product Name</Label>
                <Input
                  id="prod-name"
                  placeholder="Fresh Fuji Apple"
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-slug">Slug</Label>
                <Input
                  id="prod-slug"
                  placeholder="fresh-fuji-apple"
                  {...form.register("slug")}
                />
                {form.formState.errors.slug && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.slug.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-sku">SKU (uppercase)</Label>
                <Input
                  id="prod-sku"
                  placeholder="APPLE-FUJI-001"
                  {...form.register("sku")}
                />
                {form.formState.errors.sku && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.sku.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-brand">Brand (optional)</Label>
                <Input
                  id="prod-brand"
                  placeholder="GreenBasket Farms"
                  {...form.register("brand")}
                />
                {form.formState.errors.brand && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.brand.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-category">Category (active only)</Label>
                <Select id="prod-category" {...form.register("categoryId")}>
                  <option value="">Select a category</option>
                  {activeCategories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
                {form.formState.errors.categoryId && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.categoryId.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-unit">Unit</Label>
                <Select id="prod-unit" {...form.register("unit")}>
                  {PRODUCT_UNIT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-unit-price">Unit Price (optional)</Label>
                <Input
                  id="prod-unit-price"
                  inputMode="decimal"
                  placeholder="120.00"
                  {...form.register("unitPrice")}
                />
                {form.formState.errors.unitPrice && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.unitPrice.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-status">Status</Label>
                <Select id="prod-status" {...form.register("status")}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="archived">Archived</option>
                </Select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="prod-description">Description (optional)</Label>
                <Textarea
                  id="prod-description"
                  rows={2}
                  {...form.register("description")}
                />
                {form.formState.errors.description && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <ImageUpload
                  label="Product Images (optional)"
                  description="First image is used as the main product image. Upload up to 10 images."
                  scope="product"
                  multiple
                  maxFiles={10}
                  values={uploadedImages}
                  onChangeMultiple={setUploadedImages}
                />
              </div>

              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Button
                  type="submit"
                  disabled={
                    createProduct.isPending || activeCategories.length === 0
                  }
                >
                  {createProduct.isPending ? "Creating..." : "Create product"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4 sm:p-5">
          <form
            onSubmit={handleSearch}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="admin-prod-search">Search</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="admin-prod-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Name, slug, or SKU..."
                  className="pl-9"
                  maxLength={100}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-prod-brand">Brand</Label>
              <Input
                id="admin-prod-brand"
                value={brandInput}
                onChange={(e) => setBrandInput(e.target.value)}
                placeholder="Exact brand"
                maxLength={100}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-prod-cat">Category</Label>
              <Select
                id="admin-prod-cat"
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All categories</option>
                {(allCategoriesQuery.data?.data ?? []).map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-prod-unit">Unit</Label>
              <Select
                id="admin-prod-unit"
                value={unit}
                onChange={(e) => {
                  setUnit(e.target.value as "" | ProductUnit);
                  setPage(1);
                }}
              >
                <option value="">All units</option>
                {PRODUCT_UNIT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-prod-status">Status</Label>
              <Select
                id="admin-prod-status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as "" | Product["status"]);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="archived">Archived</option>
              </Select>
            </div>

            <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-4">
              <Button type="submit" size="sm">
                Apply filters
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReset}
              >
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Listing */}
      {productsQuery.isPending ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : productsQuery.isError ? (
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load products"
          description={
            productsQuery.error instanceof Error
              ? productsQuery.error.message
              : "Please try again."
          }
          actions={
            <Button
              variant="outline"
              onClick={() => void productsQuery.refetch()}
            >
              Try again
            </Button>
          }
        />
      ) : products.length === 0 ? (
        <StatusCard
          icon={<Boxes className="h-5 w-5" aria-hidden="true" />}
          title={
            appliedSearch || categoryId || unit || status || appliedBrand
              ? "No matching products"
              : "No products yet"
          }
          description={
            appliedSearch || categoryId || unit || status || appliedBrand
              ? "Try adjusting your search or filters."
              : "Create your first master catalogue product."
          }
        />
      ) : (
        <div className="space-y-4">
          {products.map((product) => (
            <Card key={product._id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  {product.images?.[0]?.url ? (
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border bg-muted">
                      <Image
                        src={product.images[0].url}
                        alt={product.images[0].alt || product.name}
                        fill
                        unoptimized
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground">
                      <Boxes className="h-5 w-5" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/products/${encodeURIComponent(product._id)}`}
                        className="truncate font-semibold text-foreground hover:text-primary hover:underline"
                      >
                        {product.name}
                      </Link>
                      <Badge
                        variant={productStatusBadge(product.status)}
                        className="capitalize"
                      >
                        {product.status}
                      </Badge>
                    </div>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="font-mono">SKU: {product.sku}</span>
                      <span>
                        {categoryNameMap.get(product.categoryId) ??
                          product.categoryId}
                      </span>
                      <span className="capitalize">Unit: {product.unit}</span>
                      {product.unitPrice && (
                        <span className="font-medium text-foreground tabular-nums">
                          {formatCurrency(product.unitPrice)} / {product.unit}
                        </span>
                      )}
                      {product.brand && <span>Brand: {product.brand}</span>}
                    </p>
                  </div>
                </div>

                <Link
                  href={`/admin/products/${encodeURIComponent(product._id)}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Manage
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          ))}

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            ariaLabel="Admin products pagination"
          />
        </div>
      )}
    </div>
  );
}
