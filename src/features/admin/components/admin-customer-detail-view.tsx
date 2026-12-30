"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, ArrowLeft, MapPin, Phone, User } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  updateCustomerStatusFormSchema,
  type UpdateCustomerStatusFormValues,
} from "@/features/admin/admin.schema";
import {
  useAdminCustomer,
  useUpdateCustomerStatus,
} from "@/hooks/use-admin";
import { formatDateTime } from "@/lib/format";

interface AdminCustomerDetailViewProps {
  customerId: string;
}

export function AdminCustomerDetailView({
  customerId,
}: AdminCustomerDetailViewProps) {
  const customerQuery = useAdminCustomer(customerId, true);
  const updateStatus = useUpdateCustomerStatus();
  const customer = customerQuery.data?.data;

  const form = useForm<UpdateCustomerStatusFormValues>({
    resolver: zodResolver(updateCustomerStatusFormSchema),
    defaultValues: {
      status: "active",
      banReason: "",
    },
  });

  const watchedStatus = useWatch({
    control: form.control,
    name: "status",
  });

  useEffect(() => {
    if (!customer) return;
    form.reset({
      status: customer.status,
      banReason: customer.banReason ?? "",
    });
  }, [customer, form]);

  const onSubmit = (values: UpdateCustomerStatusFormValues) => {
    if (!customer) return;
    if (
      values.status === "banned" &&
      customer.status !== "banned" &&
      !window.confirm(`Ban customer "${customer.name}"?`)
    ) {
      return;
    }

    updateStatus.mutate(
      {
        id: customer.id,
        status: values.status,
        banReason: values.status === "banned" ? values.banReason : undefined,
      },
      {
        onSuccess: () => {
          toast.success(`Customer status updated to ${values.status}.`);
        },
        onError: (err) => {
          toast.error(
            err instanceof Error
              ? err.message
              : "Failed to update customer status."
          );
        },
      }
    );
  };

  if (customerQuery.isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-44 w-full rounded-lg" />
        <Skeleton className="h-56 w-full rounded-lg" />
      </div>
    );
  }

  if (customerQuery.isError || !customer) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/customers"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to customers
        </Link>
        <StatusCard
          icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
          title="Customer not found"
          description={
            customerQuery.error instanceof Error
              ? customerQuery.error.message
              : "Could not load customer details."
          }
          actions={
            <Button
              variant="outline"
              onClick={() => void customerQuery.refetch()}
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
          href="/admin/customers"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to customers
        </Link>

        <PageHeader
          title={customer.name}
          description={`${customer.email} • Joined ${formatDateTime(customer.createdAt)}`}
          badge={
            <Badge
              variant={customer.status === "active" ? "soft" : "destructive"}
              className="capitalize"
            >
              {customer.status}
            </Badge>
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4 text-primary" aria-hidden="true" />
                Customer Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 p-5 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Customer ID
                </p>
                <p className="mt-1 break-all font-mono text-xs text-foreground">
                  {customer.id}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Phone
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-foreground">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  {customer.phone ?? "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Last Updated
                </p>
                <p className="mt-1 text-foreground">
                  {formatDateTime(customer.updatedAt)}
                </p>
              </div>
              {customer.status === "banned" && customer.banReason && (
                <div className="sm:col-span-2">
                  <p className="text-xs uppercase tracking-wider text-destructive">
                    Current Ban Reason
                  </p>
                  <p className="mt-1 text-foreground">{customer.banReason}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                Saved Addresses ({customer.addresses.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              {customer.addresses.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No delivery addresses saved yet.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {customer.addresses.map((address) => (
                    <div
                      key={address.id}
                      className="space-y-1 rounded-lg border border-border bg-muted/30 p-4 text-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          {address.label}
                        </span>
                        {address.isDefault && (
                          <Badge variant="soft">Default</Badge>
                        )}
                      </div>
                      <p className="font-medium text-foreground">
                        {address.recipientName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {address.phone}
                      </p>
                      <p className="text-xs text-foreground">
                        {address.street}
                        <br />
                        {[address.city, address.state, address.postalCode]
                          .filter(Boolean)
                          .join(", ")}
                        <br />
                        {address.country}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Account Moderation</CardTitle>
            <CardDescription>
              PATCH /api/customers/:id/status
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="customer-status">Account Status</Label>
                <Select id="customer-status" {...form.register("status")}>
                  <option value="active">Active</option>
                  <option value="banned">Banned</option>
                </Select>
              </div>

              {watchedStatus === "banned" && (
                <div className="space-y-1.5">
                  <Label htmlFor="customer-ban-reason">
                    Ban Reason (optional, 3–250 chars)
                  </Label>
                  <Textarea
                    id="customer-ban-reason"
                    rows={3}
                    placeholder="Reason for suspending this customer"
                    {...form.register("banReason")}
                  />
                  {form.formState.errors.banReason && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.banReason.message}
                    </p>
                  )}
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                variant={watchedStatus === "banned" ? "destructive" : "default"}
                disabled={updateStatus.isPending}
              >
                {updateStatus.isPending ? "Saving..." : "Update status"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
