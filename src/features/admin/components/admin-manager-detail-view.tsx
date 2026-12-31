"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";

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
import {
  reassignManagerFormSchema,
  updateManagerStatusFormSchema,
  type ReassignManagerFormValues,
  type UpdateManagerStatusFormValues,
} from "@/features/admin/admin.schema";
import {
  useAdminManager,
  useAdminStores,
  useDeleteManager,
  useReassignManager,
  useUpdateManagerApproval,
  useUpdateManagerStatus,
} from "@/hooks/use-admin";
import { formatDateTime } from "@/lib/format";

interface AdminManagerDetailViewProps {
  managerId: string;
}

export function AdminManagerDetailView({
  managerId,
}: AdminManagerDetailViewProps) {
  const router = useRouter();
  const managerQuery = useAdminManager(managerId, true);
  const activeStoresQuery = useAdminStores({
    page: 1,
    limit: 100,
    status: "active",
  });

  const reassignManager = useReassignManager();
  const updateApproval = useUpdateManagerApproval();
  const updateStatus = useUpdateManagerStatus();
  const deleteManager = useDeleteManager();

  const manager = managerQuery.data?.data;
  const activeStores = activeStoresQuery.data?.data ?? [];

  const reassignForm = useForm<ReassignManagerFormValues>({
    resolver: zodResolver(reassignManagerFormSchema),
    defaultValues: {
      storeId: "",
    },
  });

  const statusForm = useForm<UpdateManagerStatusFormValues>({
    resolver: zodResolver(updateManagerStatusFormSchema),
    defaultValues: {
      status: "active",
      banReason: "",
    },
  });

  const watchedStatus = useWatch({
    control: statusForm.control,
    name: "status",
  });

  useEffect(() => {
    if (!manager) return;
    reassignForm.reset({ storeId: manager.storeId ?? "" });
    statusForm.reset({ status: manager.status, banReason: "" });
  }, [manager, reassignForm, statusForm]);

  const onSubmitReassign = (values: ReassignManagerFormValues) => {
    if (!manager) return;
    reassignManager.mutate(
      { id: manager.id, storeId: values.storeId },
      {
        onSuccess: () => {
          toast.success("Manager reassigned successfully.");
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Failed to reassign manager."
          );
        },
      }
    );
  };

  const onSubmitStatus = (values: UpdateManagerStatusFormValues) => {
    if (!manager) return;
    updateStatus.mutate(
      {
        id: manager.id,
        status: values.status,
        banReason: values.status === "inactive" ? values.banReason : undefined,
      },
      {
        onSuccess: () => {
          toast.success(`Manager status updated to ${values.status}.`);
          statusForm.setValue("banReason", "");
        },
        onError: (err) => {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to update manager status."
          );
        },
      }
    );
  };

  const handleDelete = () => {
    if (!manager) return;
    if (
      !window.confirm(
        `Permanently delete store manager "${manager.name}"? This cannot be undone.`
      )
    ) {
      return;
    }

    deleteManager.mutate(manager.id, {
      onSuccess: () => {
        toast.success("Store manager deleted.");
        router.push("/admin/managers");
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : "Failed to delete manager."
        );
      },
    });
  };

  if (managerQuery.isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-44 w-full rounded-lg" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-56 w-full rounded-lg" />
          <Skeleton className="h-56 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (managerQuery.isError || !manager) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/managers"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to managers
        </Link>
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Manager not found"
          description={
            managerQuery.error instanceof Error
              ? managerQuery.error.message
              : "Could not load manager details."
          }
          actions={
            <Button
              variant="outline"
              onClick={() => void managerQuery.refetch()}
            >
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
          href="/admin/managers"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to managers
        </Link>

        <PageHeader
          title={manager.name}
          description={`${manager.email} • Updated ${formatDateTime(manager.updatedAt)}`}
          badge={
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={
                  (manager.approvalStatus ?? "approved") === "approved"
                    ? "soft"
                    : (manager.approvalStatus ?? "approved") === "rejected"
                      ? "destructive"
                      : "outline"
                }
                className="capitalize"
              >
                {manager.approvalStatus ?? "approved"}
              </Badge>
              <Badge
                variant={manager.status === "active" ? "soft" : "destructive"}
                className="capitalize"
              >
                {manager.status}
              </Badge>
            </div>
          }
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {(manager.approvalStatus ?? "approved") !== "approved" && (
                <Button
                  type="button"
                  size="sm"
                  disabled={updateApproval.isPending}
                  onClick={() =>
                    updateApproval.mutate(
                      { id: manager.id, approvalStatus: "approved" },
                      {
                        onSuccess: () =>
                          toast.success("Store manager approved."),
                        onError: (err) =>
                          toast.error(
                            err instanceof Error
                              ? err.message
                              : "Failed to approve manager."
                          ),
                      }
                    )
                  }
                >
                  Approve
                </Button>
              )}
              {(manager.approvalStatus ?? "approved") === "pending" && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={updateApproval.isPending}
                  onClick={() =>
                    updateApproval.mutate(
                      { id: manager.id, approvalStatus: "rejected" },
                      {
                        onSuccess: () =>
                          toast.success("Store manager application rejected."),
                        onError: (err) =>
                          toast.error(
                            err instanceof Error
                              ? err.message
                              : "Failed to reject manager."
                          ),
                      }
                    )
                  }
                >
                  Reject
                </Button>
              )}
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={deleteManager.isPending}
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete manager
              </Button>
            </div>
          }
        />
      </div>

      {/* Account info */}
      <Card>
        <CardContent className="grid gap-4 p-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Manager ID
            </p>
            <p className="mt-1 break-all font-mono text-xs text-foreground">
              {manager.id}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Role
            </p>
            <p className="mt-1 font-medium text-foreground">Store Manager</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Assigned Store ID
            </p>
            <p className="mt-1 break-all font-mono text-xs text-foreground">
              {manager.storeId ?? "Unassigned"}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Created
            </p>
            <p className="mt-1 text-foreground">
              {formatDateTime(manager.createdAt)}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Reassign store */}
        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Reassign Store</CardTitle>
            <CardDescription>
              PATCH /api/store-managers/:id/store (active stores only)
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form
              onSubmit={reassignForm.handleSubmit(onSubmitReassign)}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="reassign-store">Destination Store</Label>
                <Select
                  id="reassign-store"
                  {...reassignForm.register("storeId")}
                >
                  <option value="">Select an active store</option>
                  {activeStores.map((store) => (
                    <option key={store._id} value={store._id}>
                      {store.name}
                    </option>
                  ))}
                </Select>
                {reassignForm.formState.errors.storeId && (
                  <p className="text-xs text-destructive">
                    {reassignForm.formState.errors.storeId.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={reassignManager.isPending || activeStores.length === 0}
              >
                {reassignManager.isPending ? "Reassigning..." : "Reassign store"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Status management */}
        <Card>
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Account Status</CardTitle>
            <CardDescription>
              PATCH /api/store-managers/:id/status
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form
              onSubmit={statusForm.handleSubmit(onSubmitStatus)}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="manager-status">Status</Label>
                <Select id="manager-status" {...statusForm.register("status")}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Select>
              </div>

              {watchedStatus === "inactive" && (
                <div className="space-y-1.5">
                  <Label htmlFor="manager-ban-reason">
                    Reason (optional)
                  </Label>
                  <Input
                    id="manager-ban-reason"
                    placeholder="Reason for deactivation"
                    {...statusForm.register("banReason")}
                  />
                  {statusForm.formState.errors.banReason && (
                    <p className="text-xs text-destructive">
                      {statusForm.formState.errors.banReason.message}
                    </p>
                  )}
                </div>
              )}

              <Button type="submit" disabled={updateStatus.isPending}>
                {updateStatus.isPending ? "Updating..." : "Update status"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
