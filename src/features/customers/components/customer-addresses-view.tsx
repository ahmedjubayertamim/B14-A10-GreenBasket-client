"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  MapPin,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";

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
import { ApiError } from "@/lib/api/client";
import {
  createAddressSchema,
  updateAddressSchema,
  type CreateAddressFormValues,
  type UpdateAddressPayload,
} from "@/features/customers/customer.schema";
import {
  useAddCustomerAddress,
  useCustomerProfile,
  useRemoveCustomerAddress,
  useSetDefaultAddress,
  useUpdateCustomerAddress,
  type CreateAddressInput,
} from "@/hooks/use-customer";
import type { CustomerAddress } from "@/types/domain";

const EMPTY_FORM: CreateAddressFormValues = {
  label: "",
  recipientName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  country: "Bangladesh",
  isDefault: false,
};

type FieldErrors = Partial<
  Record<keyof CreateAddressFormValues | "form", string>
>;

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function formatAddressLines(address: {
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}): string {
  return [address.street, address.city, address.state, address.postalCode, address.country]
    .filter(Boolean)
    .join(", ");
}

function toFormValues(address: CustomerAddress): CreateAddressFormValues {
  return {
    label: address.label,
    recipientName: address.recipientName,
    phone: address.phone,
    street: address.street,
    city: address.city,
    state: address.state ?? "",
    postalCode: address.postalCode,
    country: address.country,
    isDefault: address.isDefault,
  };
}

function toValidationInput(values: CreateAddressFormValues) {
  return {
    ...values,
    ...(values.state?.trim() ? { state: values.state.trim() } : {}),
  };
}

function getFieldErrors(error: unknown): FieldErrors {
  if (!(error instanceof Error) || !("issues" in error)) {
    return {};
  }

  const issues = (error as { issues?: Array<{ path: unknown; message: string }> })
    .issues;
  if (!Array.isArray(issues)) {
    return {};
  }

  const errors: FieldErrors = {};
  for (const issue of issues) {
    const field = Array.isArray(issue.path)
      ? (issue.path[0] as keyof CreateAddressFormValues)
      : undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

interface AddressFormProps {
  idPrefix: string;
  values: CreateAddressFormValues;
  onValuesChange: (values: CreateAddressFormValues) => void;
  onSubmit: (values: CreateAddressFormValues) => void;
  isPending: boolean;
  errors: FieldErrors;
  submitLabel: string;
  onCancel?: () => void;
  defaultLocked?: boolean;
}

/**
 * Shared form used for both creating and editing delivery addresses so
 * validation rules and field layout are defined in a single place.
 */
function AddressForm({
  idPrefix,
  values,
  onValuesChange,
  onSubmit,
  isPending,
  errors,
  submitLabel,
  onCancel,
  defaultLocked = false,
}: AddressFormProps) {
  const updateField = <K extends keyof CreateAddressFormValues>(
    field: K,
    value: CreateAddressFormValues[K]
  ) => {
    onValuesChange({ ...values, [field]: value });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-label`}>Label</Label>
          <Input
            id={`${idPrefix}-label`}
            required
            maxLength={40}
            placeholder="Home, Office..."
            value={values.label}
            onChange={(event) => updateField("label", event.target.value)}
            aria-invalid={Boolean(errors.label)}
          />
          {errors.label ? (
            <p className="text-xs text-destructive">{errors.label}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-recipient`}>Recipient name</Label>
          <Input
            id={`${idPrefix}-recipient`}
            required
            minLength={2}
            maxLength={100}
            value={values.recipientName}
            onChange={(event) =>
              updateField("recipientName", event.target.value)
            }
            aria-invalid={Boolean(errors.recipientName)}
          />
          {errors.recipientName ? (
            <p className="text-xs text-destructive">{errors.recipientName}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-phone`}>Phone</Label>
          <Input
            id={`${idPrefix}-phone`}
            type="tel"
            required
            minLength={7}
            maxLength={25}
            placeholder="+8801..."
            value={values.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            aria-invalid={Boolean(errors.phone)}
          />
          {errors.phone ? (
            <p className="text-xs text-destructive">{errors.phone}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-postal`}>Postal code</Label>
          <Input
            id={`${idPrefix}-postal`}
            required
            minLength={2}
            maxLength={20}
            placeholder="1207"
            value={values.postalCode}
            onChange={(event) => updateField("postalCode", event.target.value)}
            aria-invalid={Boolean(errors.postalCode)}
          />
          {errors.postalCode ? (
            <p className="text-xs text-destructive">{errors.postalCode}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-street`}>Street address</Label>
        <Input
          id={`${idPrefix}-street`}
          required
          minLength={3}
          maxLength={200}
          placeholder="House, road, area..."
          value={values.street}
          onChange={(event) => updateField("street", event.target.value)}
          aria-invalid={Boolean(errors.street)}
        />
        {errors.street ? (
          <p className="text-xs text-destructive">{errors.street}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-city`}>City</Label>
          <Input
            id={`${idPrefix}-city`}
            required
            minLength={2}
            maxLength={80}
            value={values.city}
            onChange={(event) => updateField("city", event.target.value)}
            aria-invalid={Boolean(errors.city)}
          />
          {errors.city ? (
            <p className="text-xs text-destructive">{errors.city}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-state`}>State / District</Label>
          <Input
            id={`${idPrefix}-state`}
            maxLength={80}
            value={values.state ?? ""}
            onChange={(event) => updateField("state", event.target.value)}
            aria-invalid={Boolean(errors.state)}
          />
          {errors.state ? (
            <p className="text-xs text-destructive">{errors.state}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-country`}>Country</Label>
          <Input
            id={`${idPrefix}-country`}
            required
            minLength={2}
            maxLength={80}
            value={values.country}
            onChange={(event) => updateField("country", event.target.value)}
            aria-invalid={Boolean(errors.country)}
          />
          {errors.country ? (
            <p className="text-xs text-destructive">{errors.country}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1">
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={Boolean(values.isDefault)}
            disabled={defaultLocked}
            onChange={(event) => updateField("isDefault", event.target.checked)}
            className="h-4 w-4 accent-primary disabled:opacity-60"
          />
          Set as default delivery address
        </label>
        {defaultLocked ? (
          <p className="text-xs text-muted-foreground">
            This is your default address. Set another address as default to change it.
          </p>
        ) : null}
      </div>

      {errors.form ? (
        <p role="alert" className="text-sm text-destructive">
          {errors.form}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          disabled={isPending}
          className="w-full sm:w-auto"
        >
          {isPending ? "Saving..." : submitLabel}
        </Button>
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            <X className="h-4 w-4" aria-hidden="true" />
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}

export function CustomerAddressesView() {
  const { data, isPending, isError, error, refetch } =
    useCustomerProfile(true);
  const addAddress = useAddCustomerAddress();
  const updateAddress = useUpdateCustomerAddress();
  const setDefaultAddress = useSetDefaultAddress();
  const removeAddress = useRemoveCustomerAddress();

  const [form, setForm] = useState<CreateAddressFormValues>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<FieldErrors>({});
  const recipientInitializedRef = useRef(false);

  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<CreateAddressFormValues>(EMPTY_FORM);
  const [editErrors, setEditErrors] = useState<FieldErrors>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const profile = data?.data;
  const addresses = profile?.addresses ?? [];

  useEffect(() => {
    if (profile?.name && !recipientInitializedRef.current) {
      recipientInitializedRef.current = true;
      setForm((current) => ({ ...current, recipientName: profile.name }));
    }
  }, [profile?.name]);

  const handleAddSubmit = (values: CreateAddressFormValues) => {
    setFormErrors({});
    const parsed = createAddressSchema.safeParse(toValidationInput(values));

    if (!parsed.success) {
      setFormErrors(getFieldErrors(parsed.error));
      return;
    }

    const payload: CreateAddressInput = parsed.data;
    addAddress.mutate(payload, {
      onSuccess: () => {
        recipientInitializedRef.current = true;
        setForm({ ...EMPTY_FORM, recipientName: profile?.name ?? "" });
        toast.success("Delivery address saved");
      },
      onError: (mutationError) => {
        const message = getErrorMessage(
          mutationError,
          "We could not save this address. Please check the fields and try again."
        );
        setFormErrors({ form: message });
        toast.error("Unable to save address", { description: message });
      },
    });
  };

  const handleEditSubmit = (
    address: CustomerAddress,
    values: CreateAddressFormValues
  ) => {
    setEditErrors({});
    const parsed = updateAddressSchema.safeParse(toValidationInput(values));

    if (!parsed.success) {
      setEditErrors(getFieldErrors(parsed.error));
      return;
    }

    const next: UpdateAddressPayload = parsed.data;
    const original = toFormValues(address);
    const changes: UpdateAddressPayload = {
      ...(next.label !== original.label && { label: next.label }),
      ...(next.recipientName !== original.recipientName && {
        recipientName: next.recipientName,
      }),
      ...(next.phone !== original.phone && { phone: next.phone }),
      ...(next.street !== original.street && { street: next.street }),
      ...(next.city !== original.city && { city: next.city }),
      ...(next.state !== undefined &&
        next.state !== original.state && { state: next.state }),
      ...(next.postalCode !== original.postalCode && {
        postalCode: next.postalCode,
      }),
      ...(next.country !== original.country && { country: next.country }),
      ...(next.isDefault === true && !address.isDefault && {
        isDefault: true,
      }),
    };

    if (Object.keys(changes).length === 0) {
      setEditErrors({ form: "No changes to save." });
      return;
    }

    updateAddress.mutate(
      { addressId: address.id, input: changes },
      {
        onSuccess: () => {
          setEditingAddressId(null);
          setEditErrors({});
          toast.success("Delivery address updated");
        },
        onError: (mutationError) => {
          const message = getErrorMessage(
            mutationError,
            "We could not update this address. Please check the fields and try again."
          );
          setEditErrors({ form: message });
          toast.error("Unable to update address", { description: message });
        },
      }
    );
  };

  const handleSetDefault = (addressId: string) => {
    setDeleteError(null);
    setDefaultAddress.mutate(addressId, {
      onSuccess: () => toast.success("Default address updated"),
      onError: (mutationError) =>
        toast.error("Unable to update default address", {
          description: getErrorMessage(mutationError, "Please try again."),
        }),
    });
  };

  const handleRemove = (addressId: string) => {
    setDeleteError(null);
    removeAddress.mutate(addressId, {
      onSuccess: () => {
        setConfirmDeleteId(null);
        if (editingAddressId === addressId) {
          setEditingAddressId(null);
        }
        toast.success("Address removed");
      },
      onError: (mutationError) => {
        setConfirmDeleteId(null);
        const status =
          mutationError instanceof ApiError ? mutationError.status : undefined;
        const message = getErrorMessage(mutationError, "Please try again.");
        const workflowRestricted =
          status === 409 &&
          /active|order|checkout|required|in use/i.test(message);
        const displayMessage = workflowRestricted
          ? "This address is currently required by an active workflow and cannot be deleted right now."
          : message;
        setDeleteError(displayMessage);
        toast.error("Unable to remove address", {
          description: displayMessage,
        });
      },
    });
  };

  if (isPending) {
    return (
      <div
        className="space-y-6"
        aria-busy="true"
        aria-label="Loading delivery addresses"
      >
        <Skeleton className="h-8 w-52" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 w-full rounded-lg" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <StatusCard
        icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
        title="Unable to load delivery addresses"
        description={
          error instanceof Error && error.message
            ? error.message
            : "We could not load your saved addresses right now."
        }
        actions={
          <Button size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        }
      />
    );
  }

  const busy =
    addAddress.isPending ||
    updateAddress.isPending ||
    setDefaultAddress.isPending ||
    removeAddress.isPending;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Delivery Addresses"
        description="Manage saved addresses for GreenBasket deliveries and checkout."
        badge={<Badge variant="soft">{addresses.length} saved</Badge>}
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="space-y-1 px-5 py-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Plus className="h-4 w-4 text-primary" aria-hidden="true" />
              Add a delivery address
            </CardTitle>
            <CardDescription>
              Your addresses are validated and snapshotted when you place an order.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <AddressForm
              idPrefix="address"
              values={form}
              onValuesChange={(next) => {
                setForm(next);
                setFormErrors({});
              }}
              onSubmit={handleAddSubmit}
              isPending={busy}
              errors={formErrors}
              submitLabel="Save address"
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          {deleteError ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {deleteError}
            </div>
          ) : null}

          {addresses.length === 0 ? (
            <StatusCard
              icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
              title="No saved addresses yet"
              description="Add a delivery address to enable checkout."
            />
          ) : (
            addresses.map((address) => {
              const isEditing = editingAddressId === address.id;
              return (
                <Card key={address.id}>
                  <CardHeader className="space-y-1 px-5 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="flex items-center gap-2 text-base">
                        {address.label}
                        {address.isDefault ? (
                          <Badge variant="soft">Default</Badge>
                        ) : null}
                      </CardTitle>
                      <div className="flex items-center gap-1">
                        {!isEditing ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingAddressId(address.id);
                              setEditForm(toFormValues(address));
                              setEditErrors({});
                              setConfirmDeleteId(null);
                              setDeleteError(null);
                            }}
                            disabled={busy}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </Button>
                        ) : null}
                        {!address.isDefault && !isEditing ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSetDefault(address.id)}
                            disabled={busy}
                          >
                            <Star className="h-3.5 w-3.5" aria-hidden="true" />
                            Set default
                          </Button>
                        ) : null}
                        {!isEditing && confirmDeleteId !== address.id ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => {
                              setConfirmDeleteId(address.id);
                              setDeleteError(null);
                            }}
                            disabled={busy}
                            aria-label={`Remove ${address.label} address`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 px-5 pb-4 text-sm">
                    {isEditing ? (
                      <AddressForm
                        idPrefix={`edit-${address.id}`}
                        values={editForm}
                        onValuesChange={(next) => {
                          setEditForm(next);
                          setEditErrors({});
                        }}
                        onSubmit={(values) => handleEditSubmit(address, values)}
                        isPending={busy}
                        errors={editErrors}
                        submitLabel="Update address"
                        defaultLocked={address.isDefault}
                        onCancel={() => {
                          setEditingAddressId(null);
                          setEditErrors({});
                        }}
                      />
                    ) : (
                      <div className="space-y-1">
                        <p className="font-medium text-foreground">
                          {address.recipientName}
                        </p>
                        <p className="text-muted-foreground">
                          {formatAddressLines(address)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {address.phone}
                        </p>
                      </div>
                    )}

                    {confirmDeleteId === address.id && !isEditing ? (
                      <div className="flex flex-wrap items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3">
                        <p className="flex-1 text-xs text-destructive">
                          Delete &ldquo;{address.label}&rdquo;?
                        </p>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRemove(address.id)}
                          disabled={busy}
                        >
                          {removeAddress.isPending ? "Deleting..." : "Delete"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={busy}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })
          )}

          <Link
            href="/checkout"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Continue to checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
