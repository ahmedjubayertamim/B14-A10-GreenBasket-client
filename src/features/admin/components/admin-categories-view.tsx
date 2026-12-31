"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  FolderTree,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { ImageUpload } from "@/components/common/image-upload";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import { StatusCard } from "@/components/common/status-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  categoryFormSchema,
  type CategoryFormValues,
} from "@/features/admin/admin.schema";
import {
  useAdminCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "@/hooks/use-admin";
import { formatDate } from "@/lib/format";
import type { Category, CategoryStatus } from "@/types/domain";

const PAGE_SIZE = 10;

export function AdminCategoriesView() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"" | CategoryStatus>("");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const categoriesQuery = useAdminCategories({
    page,
    limit: PAGE_SIZE,
    status: statusFilter || undefined,
    search: appliedSearch || undefined,
  });

  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      imageUrl: "",
      bannerUrl: "",
      status: "active",
    },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      name: "",
      slug: "",
      description: "",
      imageUrl: "",
      bannerUrl: "",
      status: "active",
    });
    setShowForm(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    form.reset({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      imageUrl: category.imageUrl ?? "",
      bannerUrl: category.bannerUrl ?? "",
      status: category.status,
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const onSubmit = (values: CategoryFormValues) => {
    const payload = {
      name: values.name,
      slug: values.slug,
      ...(values.description ? { description: values.description } : {}),
      ...(values.imageUrl ? { imageUrl: values.imageUrl } : {}),
      ...(values.bannerUrl ? { bannerUrl: values.bannerUrl } : {}),
      status: values.status,
    };

    if (editing) {
      updateCategory.mutate(
        { id: editing._id, payload },
        {
          onSuccess: () => {
            toast.success("Category updated.");
            closeForm();
          },
          onError: (err) => {
            toast.error(
              err instanceof Error ? err.message : "Failed to update category."
            );
          },
        }
      );
      return;
    }

    createCategory.mutate(payload, {
      onSuccess: () => {
        toast.success("Category created.");
        closeForm();
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : "Failed to create category."
        );
      },
    });
  };

  const handleToggleStatus = (category: Category) => {
    const next: CategoryStatus =
      category.status === "active" ? "inactive" : "active";
    updateCategory.mutate(
      { id: category._id, payload: { status: next } },
      {
        onSuccess: () => {
          toast.success(`Category marked as ${next}.`);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to update category status."
          );
        },
      }
    );
  };

  const handleDelete = (category: Category) => {
    if (
      !window.confirm(
        `Delete category "${category.name}"? Categories referenced by products cannot be deleted.`
      )
    ) {
      return;
    }

    deleteCategory.mutate(category._id, {
      onSuccess: () => {
        toast.success("Category deleted.");
      },
      onError: (err) => {
        toast.error(
          err instanceof Error
            ? err.message
            : "Cannot delete category (it may be referenced by products)."
        );
      },
    });
  };

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("");
    setPage(1);
  };

  const categories = categoriesQuery.data?.data ?? [];
  const pagination = categoriesQuery.data?.pagination;
  const totalCount = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Manage active and inactive grocery categories across GreenBasket."
        badge={
          <Badge variant="outline">
            {totalCount} {totalCount === 1 ? "category" : "categories"}
          </Badge>
        }
        actions={
          <Button
            type="button"
            size="sm"
            variant={showForm ? "outline" : "default"}
            onClick={showForm ? closeForm : openCreate}
          >
            {showForm ? (
              <>
                <X className="h-4 w-4" aria-hidden="true" />
                Cancel
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create category
              </>
            )}
          </Button>
        }
      />

      {showForm && (
        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">
              {editing ? `Edit "${editing.name}"` : "Create Category"}
            </CardTitle>
            <CardDescription>
              {editing
                ? "Updates via PATCH /api/categories/:id"
                : "Creates via POST /api/categories"}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">Category Name</Label>
                <Input
                  id="cat-name"
                  placeholder="Fresh Vegetables"
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cat-slug">Slug</Label>
                <Input
                  id="cat-slug"
                  placeholder="fresh-vegetables"
                  {...form.register("slug")}
                />
                {form.formState.errors.slug && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.slug.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cat-status">Status</Label>
                <Select id="cat-status" {...form.register("status")}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="cat-description">Description (optional)</Label>
                <Textarea
                  id="cat-description"
                  rows={2}
                  {...form.register("description")}
                />
                {form.formState.errors.description && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-1">
                <ImageUpload
                  label="Category Image (optional)"
                  description="Square thumbnail shown in category cards."
                  scope="category"
                  aspect="square"
                  value={form.watch("imageUrl") || ""}
                  onChange={(url) =>
                    form.setValue("imageUrl", url, { shouldDirty: true })
                  }
                />
              </div>

              <div className="sm:col-span-1">
                <ImageUpload
                  label="Category Banner (optional)"
                  description="Wide banner shown on category headers."
                  scope="category"
                  aspect="banner"
                  value={form.watch("bannerUrl") || ""}
                  onChange={(url) =>
                    form.setValue("bannerUrl", url, { shouldDirty: true })
                  }
                />
              </div>

              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Button
                  type="submit"
                  disabled={createCategory.isPending || updateCategory.isPending}
                >
                  {createCategory.isPending || updateCategory.isPending
                    ? "Saving..."
                    : editing
                      ? "Save changes"
                      : "Create category"}
                </Button>
                <Button type="button" variant="outline" onClick={closeForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-4 sm:p-5">
          <form
            onSubmit={handleSearch}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="admin-cat-search">Search categories</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="admin-cat-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by name or slug..."
                  className="pl-9"
                  maxLength={100}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-cat-status">Status</Label>
              <Select
                id="admin-cat-status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as "" | CategoryStatus);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </Select>
            </div>

            <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-3">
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

      {categoriesQuery.isPending ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      ) : categoriesQuery.isError ? (
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load categories"
          description={
            categoriesQuery.error instanceof Error
              ? categoriesQuery.error.message
              : "Please try again."
          }
          actions={
            <Button
              variant="outline"
              onClick={() => void categoriesQuery.refetch()}
            >
              Try again
            </Button>
          }
        />
      ) : categories.length === 0 ? (
        <StatusCard
          icon={<FolderTree className="h-5 w-5" aria-hidden="true" />}
          title={
            appliedSearch || statusFilter
              ? "No matching categories"
              : "No categories yet"
          }
          description={
            appliedSearch || statusFilter
              ? "Try adjusting your search or status filter."
              : "Create your first grocery category."
          }
        />
      ) : (
        <div className="space-y-4">
          {categories.map((category) => (
            <Card key={category._id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  {category.imageUrl ? (
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border bg-muted">
                      <Image
                        src={category.imageUrl}
                        alt={category.name}
                        fill
                        unoptimized
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground">
                      <FolderTree className="h-5 w-5" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-foreground">
                        {category.name}
                      </p>
                      <Badge
                        variant={
                          category.status === "active" ? "soft" : "secondary"
                        }
                        className="capitalize"
                      >
                        {category.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-mono">{category.slug}</span> • Created{" "}
                      {formatDate(category.createdAt)}
                    </p>
                    {category.description && (
                      <p className="text-xs text-muted-foreground">
                        {category.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={updateCategory.isPending}
                    onClick={() => handleToggleStatus(category)}
                  >
                    {category.status === "active" ? "Deactivate" : "Activate"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(category)}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={deleteCategory.isPending}
                    onClick={() => handleDelete(category)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            ariaLabel="Admin categories pagination"
          />
        </div>
      )}
    </div>
  );
}
