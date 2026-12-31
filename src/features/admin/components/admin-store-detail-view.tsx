"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ImageUpload } from "@/components/common/image-upload";
import { PageHeader } from "@/components/common/page-header";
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
  storeEditFormSchema,
  type StoreEditFormValues,
} from "@/features/admin/admin.schema";
import {
  useAdminStore,
  useDeleteStore,
  useUpdateStore,
} from "@/hooks/use-admin";
import { formatDateTime } from "@/lib/format";

interface AdminStoreDetailViewProps {
  storeId: string;
}

export function AdminStoreDetailView({ storeId }: AdminStoreDetailViewProps) {
  const router = useRouter();
  const storeQuery = useAdminStore(storeId, true);
  const updateStore = useUpdateStore();
  const deleteStore = useDeleteStore();

  const store = storeQuery.data?.data;

  const form = useForm<StoreEditFormValues>({
    resolver: zodResolver(storeEditFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      email: "",
      phone: "",
      street: "",
      city: "",
      district: "",
      postalCode: "",
      country: "",
      logo: "",
      status: "active",
    },
  });

  useEffect(() => {
    if (!store) return;
    form.reset({
      name: store.name,
      slug: store.slug,
      description: store.description ?? "",
      email: store.email,
      phone: store.phone,
      street: store.address.street,
      city: store.address.city,
      district: store.address.district,
      postalCode: store.address.postalCode ?? "",
      country: store.address.country,
      logo: store.logo ?? "",
      coverImageUrl: store.coverImageUrl ?? "",
      status: store.status,
    });
  }, [store, form]);

  const onSubmit = (values: StoreEditFormValues) => {
    if (!store) return;
    updateStore.mutate(
      {
        id: store._id,
        payload: {
          name: values.name,
          slug: values.slug,
          ...(values.description ? { description: values.description } : {}),
          email: values.email,
          phone: values.phone,
          address: {
            street: values.street,
            city: values.city,
            district: values.district,
            ...(values.postalCode ? { postalCode: values.postalCode } : {}),
            country: values.country,
          },
          ...(values.logo ? { logo: values.logo } : {}),
          ...(values.coverImageUrl
            ? { coverImageUrl: values.coverImageUrl }
            : {}),
          status: values.status,
        },
      },
      {
        onSuccess: () => {
          toast.success("Store updated successfully.");
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Failed to update store."
          );
        },
      }
    );
  };

  const handleDelete = () => {
    if (!store) return;
    if (
      !window.confirm(
        `Permanently delete "${store.name}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    deleteStore.mutate(store._id, {
      onSuccess: () => {
        toast.success("Store deleted.");
        router.push("/admin/stores");
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : "Failed to delete store."
        );
      },
    });
  };

  if (storeQuery.isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    );
  }

  if (storeQuery.isError || !store) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/stores"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to stores
        </Link>
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Store not found"
          description={
            storeQuery.error instanceof Error
              ? storeQuery.error.message
              : "Could not load store details."
          }
          actions={
            <Button variant="outline" onClick={() => void storeQuery.refetch()}>
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <Link
          href="/admin/stores"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to stores
        </Link>

        <PageHeader
          title={store.name}
          description={`ID: ${store._id} • Updated ${formatDateTime(store.updatedAt)}`}
          badge={
            <Badge
              variant={
                store.status === "active"
                  ? "soft"
                  : store.status === "suspended"
                    ? "destructive"
                    : "secondary"
              }
              className="capitalize"
            >
              {store.status}
            </Badge>
          }
          actions={
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={deleteStore.isPending}
              onClick={handleDelete}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete store
            </Button>
          }
        />
      </div>

      <Card>
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="text-base">Store Details &amp; Status</CardTitle>
          <CardDescription>Updates via PATCH /api/stores/:id</CardDescription>
        </CardHeader>
        <CardContent className="p-5">
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div className="space-y-1.5">
              <Label htmlFor="edit-store-name">Store Name</Label>
              <Input id="edit-store-name" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-store-slug">Slug</Label>
              <Input id="edit-store-slug" {...form.register("slug")} />
              {form.formState.errors.slug && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.slug.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-store-email">Email</Label>
              <Input
                id="edit-store-email"
                type="email"
                {...form.register("email")}
              />
              {form.formState.errors.email && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-store-phone">Phone</Label>
              <Input id="edit-store-phone" {...form.register("phone")} />
              {form.formState.errors.phone && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-store-status">Status</Label>
              <Select id="edit-store-status" {...form.register("status")}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </Select>
            </div>

            <div className="sm:col-span-1">
              <ImageUpload
                label="Store Logo (optional)"
                description="Square logo shown on store cards and headers."
                scope="store"
                aspect="square"
                value={form.watch("logo") || ""}
                onChange={(url) =>
                  form.setValue("logo", url, { shouldDirty: true })
                }
              />
            </div>

            <div className="sm:col-span-1">
              <ImageUpload
                label="Store Cover Image (optional)"
                description="Wide cover banner for the store page."
                scope="store"
                aspect="banner"
                value={form.watch("coverImageUrl") || ""}
                onChange={(url) =>
                  form.setValue("coverImageUrl", url, { shouldDirty: true })
                }
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="edit-store-description">Description</Label>
              <Textarea
                id="edit-store-description"
                rows={3}
                {...form.register("description")}
              />
              {form.formState.errors.description && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.description.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="edit-store-street">Street Address</Label>
              <Input id="edit-store-street" {...form.register("street")} />
              {form.formState.errors.street && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.street.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-store-city">City</Label>
              <Input id="edit-store-city" {...form.register("city")} />
              {form.formState.errors.city && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.city.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-store-district">District</Label>
              <Input id="edit-store-district" {...form.register("district")} />
              {form.formState.errors.district && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.district.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-store-postal">Postal Code (optional)</Label>
              <Input id="edit-store-postal" {...form.register("postalCode")} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-store-country">Country</Label>
              <Input id="edit-store-country" {...form.register("country")} />
              {form.formState.errors.country && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.country.message}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" disabled={updateStore.isPending}>
                {updateStore.isPending ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
