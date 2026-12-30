"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Ban, CheckCircle2, Mail, MapPin, Phone, User } from "lucide-react";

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
import { Skeleton } from "@/components/ui/skeleton";
import { updateCustomerProfileSchema } from "@/features/customers/customer.schema";
import {
  useCustomerProfile,
  useUpdateCustomerProfile,
  type UpdateCustomerProfileInput,
} from "@/hooks/use-customer";
import { formatDate } from "@/lib/format";
import type { CustomerProfile } from "@/types/domain";

type ProfileFieldErrors = Partial<Record<"name" | "phone" | "form", string>>;

function getProfileFieldErrors(error: unknown): ProfileFieldErrors {
  if (!(error instanceof Error) || !("issues" in error)) {
    return {};
  }

  const issues = (error as { issues?: Array<{ path: unknown; message: string }> })
    .issues;
  if (!Array.isArray(issues)) {
    return {};
  }

  const errors: ProfileFieldErrors = {};
  for (const issue of issues) {
    const field: unknown = Array.isArray(issue.path) ? issue.path[0] : undefined;
    if ((field === "name" || field === "phone") && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

function formatDefaultAddress(profile: CustomerProfile): string | null {
  const address =
    profile.addresses.find((entry) => entry.id === profile.defaultAddressId) ??
    profile.addresses.find((entry) => entry.isDefault) ??
    profile.addresses[0];
  if (!address) {
    return null;
  }

  return [
    address.label,
    address.street,
    address.city,
    address.state,
    address.postalCode,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");
}

export function CustomerProfileView() {
  const { data, isPending, isError, error, refetch } = useCustomerProfile(true);
  const updateProfile = useUpdateCustomerProfile();

  const profile = data?.data;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!profile || initializedRef.current) {
      return;
    }
    initializedRef.current = true;
    setName(profile.name);
    setPhone(profile.phone ?? "");
  }, [profile]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});

    const parsed = updateCustomerProfileSchema.safeParse({
      ...(name.trim() !== (profile?.name ?? "") && { name }),
      ...(phone.trim() !== (profile?.phone ?? "") && { phone }),
    });

    if (!parsed.success) {
      setFieldErrors(getProfileFieldErrors(parsed.error));
      return;
    }

    const payload: UpdateCustomerProfileInput = parsed.data;
    if (Object.keys(payload).length === 0) {
      setFieldErrors({ form: "No changes to save." });
      return;
    }

    updateProfile.mutate(payload, {
      onSuccess: (response) => {
        setName(response.data.name);
        setPhone(response.data.phone ?? "");
        toast.success("Profile updated");
      },
      onError: (mutationError) => {
        const message =
          mutationError instanceof Error && mutationError.message
            ? mutationError.message
            : "We could not update your profile. Please try again.";
        setFieldErrors({ form: message });
        toast.error("Unable to update profile", { description: message });
      },
    });
  };

  if (isPending) {
    return (
      <div
        className="space-y-6"
        aria-busy="true"
        aria-label="Loading customer profile"
      >
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-64 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <StatusCard
        icon={<User className="h-5 w-5" aria-hidden="true" />}
        title="Unable to load your profile"
        description={
          error instanceof Error && error.message
            ? error.message
            : "We could not load your customer profile right now."
        }
        actions={
          <Button size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        }
      />
    );
  }

  const defaultAddress = formatDefaultAddress(profile);

  return (
    <div className="space-y-8">
      <PageHeader
        title="My Profile"
        description="View your account details and update your supported contact information."
        badge={
          <Badge variant={profile.status === "active" ? "soft" : "destructive"}>
            {profile.status === "active" ? "Active" : "Suspended"}
          </Badge>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="space-y-1 px-5 py-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4 text-primary" aria-hidden="true" />
              Account information
            </CardTitle>
            <CardDescription>
              Your email address is managed by your authentication account and
              cannot be changed here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pb-5 text-sm">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary">
                <User className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-foreground">
                  {profile.name}
                </p>
                <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {profile.email}
                </p>
              </div>
            </div>

            <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Account status
                </p>
                <p className="mt-1 flex items-center gap-1.5 font-medium text-foreground">
                  {profile.status === "active" ? (
                    <CheckCircle2
                      className="h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                  ) : (
                    <Ban
                      className="h-4 w-4 text-destructive"
                      aria-hidden="true"
                    />
                  )}
                  {profile.status === "active" ? "Active" : "Suspended"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Member since
                </p>
                <p className="mt-1 text-foreground">
                  {formatDate(profile.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Phone
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-foreground">
                  <Phone className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  {profile.phone ?? "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Saved addresses
                </p>
                <p className="mt-1 text-foreground">
                  {profile.addresses.length}
                </p>
              </div>
            </div>

            {profile.status === "banned" && profile.banReason ? (
              <p role="alert" className="rounded-md bg-destructive/5 p-3 text-xs text-destructive">
                Suspension reason: {profile.banReason}
              </p>
            ) : null}

            <div className="border-t border-border pt-4">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Default delivery address
              </p>
              <p className="mt-1 text-foreground">
                {defaultAddress ?? "No saved address yet"}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href="/account/addresses"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Manage addresses
                </Link>
                <Link
                  href="/account/orders"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  View orders
                </Link>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Last updated {formatDate(profile.updatedAt)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-1 px-5 py-4">
            <CardTitle className="text-base">Edit profile</CardTitle>
            <CardDescription>
              Update your display name or contact phone number.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">Full name</Label>
                <Input
                  id="profile-name"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setFieldErrors({});
                  }}
                  aria-invalid={Boolean(fieldErrors.name)}
                />
                {fieldErrors.name ? (
                  <p className="text-xs text-destructive">{fieldErrors.name}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-email">Email</Label>
                <Input
                  id="profile-email"
                  value={profile.email}
                  disabled
                  readOnly
                />
                <p className="text-xs text-muted-foreground">
                  Email changes are not supported by the customer profile API.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-phone">Phone</Label>
                <Input
                  id="profile-phone"
                  type="tel"
                  minLength={7}
                  maxLength={25}
                  placeholder="+8801..."
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    setFieldErrors({});
                  }}
                  aria-invalid={Boolean(fieldErrors.phone)}
                />
                {fieldErrors.phone ? (
                  <p className="text-xs text-destructive">{fieldErrors.phone}</p>
                ) : null}
              </div>

              {fieldErrors.form ? (
                <p role="alert" className="text-sm text-destructive">
                  {fieldErrors.form}
                </p>
              ) : null}

              <Button type="submit" disabled={updateProfile.isPending}>
                {updateProfile.isPending ? "Saving..." : "Save changes"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
