"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowRight,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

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
import {
  createManagerFormSchema,
  type CreateManagerFormValues,
} from "@/features/admin/admin.schema";
import {
  useAdminManagers,
  useAdminStores,
  useCreateManager,
} from "@/hooks/use-admin";
import { formatDate } from "@/lib/format";

const PAGE_SIZE = 10;

export function AdminManagersView() {
  const [page, setPage] = useState(1);
  const [storeFilter, setStoreFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const managersQuery = useAdminManagers({
    page,
    limit: PAGE_SIZE,
    storeId: storeFilter || undefined,
    search: appliedSearch || undefined,
  });

  const allStoresQuery = useAdminStores({ page: 1, limit: 100 });
  const activeStoresQuery = useAdminStores({
    page: 1,
    limit: 100,
    status: "active",
  });

  const storeNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const store of allStoresQuery.data?.data ?? []) {
      map.set(store._id, store.name);
    }
    return map;
  }, [allStoresQuery.data?.data]);

  const activeStores = activeStoresQuery.data?.data ?? [];
  const createManager = useCreateManager();

  const form = useForm<CreateManagerFormValues>({
    resolver: zodResolver(createManagerFormSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      storeId: "",
    },
  });

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleReset = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStoreFilter("");
    setPage(1);
  };

  const onSubmitCreate = (values: CreateManagerFormValues) => {
    createManager.mutate(values, {
      onSuccess: (res) => {
        toast.success(`Store manager "${res.data.name}" created.`);
        form.reset();
        setShowCreate(false);
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : "Failed to create manager."
        );
      },
    });
  };

  const managers = managersQuery.data?.data ?? [];
  const pagination = managersQuery.data?.pagination;
  const totalCount = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Store Managers"
        description="Create, assign, reassign, activate, deactivate, or delete store managers."
        badge={
          <Badge variant="outline">
            {totalCount} {totalCount === 1 ? "manager" : "managers"}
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
                Create manager
              </>
            )}
          </Button>
        }
      />

      {showCreate && (
        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Create Store Manager</CardTitle>
            <CardDescription>
              Submits to POST /api/store-managers. Managers must be assigned to
              an active store.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form
              onSubmit={form.handleSubmit(onSubmitCreate)}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="space-y-1.5">
                <Label htmlFor="create-manager-name">Full Name</Label>
                <Input
                  id="create-manager-name"
                  placeholder="Ayesha Rahman"
                  {...form.register("name")}
                />
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-manager-email">Email</Label>
                <Input
                  id="create-manager-email"
                  type="email"
                  placeholder="manager@greenbasket.com"
                  {...form.register("email")}
                />
                {form.formState.errors.email && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-manager-password">
                  Temporary Password
                </Label>
                <Input
                  id="create-manager-password"
                  type="password"
                  placeholder="Min 8 characters"
                  {...form.register("password")}
                />
                {form.formState.errors.password && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-manager-store">Assigned Store</Label>
                <Select
                  id="create-manager-store"
                  {...form.register("storeId")}
                >
                  <option value="">Select an active store</option>
                  {activeStores.map((store) => (
                    <option key={store._id} value={store._id}>
                      {store.name}
                    </option>
                  ))}
                </Select>
                {form.formState.errors.storeId && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.storeId.message}
                  </p>
                )}
                {!activeStoresQuery.isPending && activeStores.length === 0 && (
                  <p className="text-xs text-warning">
                    No active stores available. Create or activate a store
                    first.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 sm:col-span-2">
                <Button
                  type="submit"
                  disabled={createManager.isPending || activeStores.length === 0}
                >
                  {createManager.isPending ? "Creating..." : "Create manager"}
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
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="admin-manager-search">Search managers</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="admin-manager-search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by name or email..."
                  className="pl-9"
                  maxLength={100}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-manager-store">Filter by store</Label>
              <Select
                id="admin-manager-store"
                value={storeFilter}
                onChange={(e) => {
                  setStoreFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All stores</option>
                {(allStoresQuery.data?.data ?? []).map((store) => (
                  <option key={store._id} value={store._id}>
                    {store.name}
                  </option>
                ))}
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

      {/* Listing */}
      {managersQuery.isPending ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      ) : managersQuery.isError ? (
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Unable to load store managers"
          description={
            managersQuery.error instanceof Error
              ? managersQuery.error.message
              : "Please try again."
          }
          actions={
            <Button
              variant="outline"
              onClick={() => void managersQuery.refetch()}
            >
              Try again
            </Button>
          }
        />
      ) : managers.length === 0 ? (
        <StatusCard
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
          title={
            appliedSearch || storeFilter
              ? "No matching managers"
              : "No store managers yet"
          }
          description={
            appliedSearch || storeFilter
              ? "Try adjusting your search or store filter."
              : "Create a store manager and assign them to an active store."
          }
        />
      ) : (
        <div className="space-y-4">
          {managers.map((manager) => {
            const storeName = manager.storeId
              ? (storeNameMap.get(manager.storeId) ?? manager.storeId)
              : "Unassigned";

            return (
              <Card key={manager.id}>
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/managers/${encodeURIComponent(manager.id)}`}
                        className="truncate font-semibold text-foreground hover:text-primary hover:underline"
                      >
                        {manager.name}
                      </Link>
                      <Badge
                        variant={
                          manager.status === "active" ? "soft" : "destructive"
                        }
                        className="capitalize"
                      >
                        {manager.status}
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {manager.email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Store:{" "}
                      <span className="font-medium text-foreground">
                        {storeName}
                      </span>{" "}
                      • Joined {formatDate(manager.createdAt)}
                    </p>
                  </div>

                  <Link
                    href={`/admin/managers/${encodeURIComponent(manager.id)}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    Manage
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </CardContent>
              </Card>
            );
          })}

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            ariaLabel="Admin store managers pagination"
          />
        </div>
      )}
    </div>
  );
}
