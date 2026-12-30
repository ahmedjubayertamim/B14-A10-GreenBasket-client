import { z } from "zod";

/**
 * Client-side validation mirroring server/src/modules/customers/customer.validation.ts.
 * The API remains the authority for all mutations; these schemas give immediate,
 * consistent form feedback before a request is sent.
 */
const normalizeSpaces = (value: string): string =>
  value.trim().replace(/\s+/g, " ");

const phoneSchema = z
  .string()
  .trim()
  .min(7, "Phone must be at least 7 characters")
  .max(25, "Phone must be at most 25 characters")
  .regex(/^[+\d\s()-]+$/, "Phone contains invalid characters");

const labelSchema = z
  .string()
  .transform(normalizeSpaces)
  .pipe(z.string().min(1, "Label is required").max(40, "Label is too long"));

const recipientNameSchema = z
  .string()
  .transform(normalizeSpaces)
  .pipe(
    z
      .string()
      .min(2, "Recipient name must be at least 2 characters")
      .max(100, "Recipient name is too long")
  );

const streetSchema = z
  .string()
  .transform(normalizeSpaces)
  .pipe(
    z
      .string()
      .min(3, "Street address must be at least 3 characters")
      .max(200, "Street address is too long")
  );

const citySchema = z
  .string()
  .transform(normalizeSpaces)
  .pipe(
    z
      .string()
      .min(2, "City must be at least 2 characters")
      .max(80, "City is too long")
  );

const stateSchema = z
  .string()
  .transform(normalizeSpaces)
  .pipe(
    z
      .string()
      .min(1, "State / district cannot be empty")
      .max(80, "State / district is too long")
  );

const postalCodeSchema = z
  .string()
  .trim()
  .min(2, "Postal code must be at least 2 characters")
  .max(20, "Postal code is too long");

const countrySchema = z
  .string()
  .transform(normalizeSpaces)
  .pipe(
    z
      .string()
      .min(2, "Country must be at least 2 characters")
      .max(80, "Country is too long")
  );

export const updateCustomerProfileSchema = z
  .strictObject({
    name: z
      .string()
      .transform(normalizeSpaces)
      .pipe(
        z
          .string()
          .min(2, "Name must be at least 2 characters")
          .max(100, "Name must be at most 100 characters")
      )
      .optional(),
    phone: phoneSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const createAddressSchema = z.strictObject({
  label: labelSchema,
  recipientName: recipientNameSchema,
  phone: phoneSchema,
  street: streetSchema,
  city: citySchema,
  state: stateSchema.optional(),
  postalCode: postalCodeSchema,
  country: countrySchema,
  isDefault: z.boolean().optional(),
});

export const updateAddressSchema = z
  .strictObject({
    label: labelSchema.optional(),
    recipientName: recipientNameSchema.optional(),
    phone: phoneSchema.optional(),
    street: streetSchema.optional(),
    city: citySchema.optional(),
    state: stateSchema.optional(),
    postalCode: postalCodeSchema.optional(),
    country: countrySchema.optional(),
    isDefault: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be changed",
  });

export type CreateAddressFormValues = z.input<typeof createAddressSchema>;
export type UpdateAddressPayload = z.output<typeof updateAddressSchema>;
