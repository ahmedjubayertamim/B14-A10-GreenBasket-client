import { z } from "zod";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OBJECT_ID_REGEX = /^[0-9a-f]{24}$/;

const optionalHttpUrl = z
  .string()
  .trim()
  .refine(
    (value) => {
      if (value === "") return true;
      try {
        const protocol = new URL(value).protocol;
        return protocol === "http:" || protocol === "https:";
      } catch {
        return false;
      }
    },
    "Logo URL must be a valid http or https URL"
  )
  .optional();

export const storeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Store name must be at least 2 characters")
    .max(100, "Store name must be at most 100 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .max(100, "Slug must be at most 100 characters")
    .regex(
      SLUG_REGEX,
      "Slug must contain only lowercase letters, numbers, and single hyphens"
    ),
  description: z
    .string()
    .trim()
    .max(1000, "Description must be at most 1000 characters")
    .optional(),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(7, "Phone must be at least 7 characters")
    .max(20, "Phone must be at most 20 characters"),
  street: z.string().trim().min(1, "Street is required"),
  city: z.string().trim().min(1, "City is required"),
  district: z.string().trim().min(1, "District is required"),
  postalCode: z.string().trim().optional(),
  country: z.string().trim().min(1, "Country is required"),
  logo: optionalHttpUrl,
  coverImageUrl: optionalHttpUrl,
});

export type StoreFormValues = z.infer<typeof storeFormSchema>;

export const storeEditFormSchema = storeFormSchema.extend({
  status: z.enum(["active", "inactive", "suspended"]),
});

export type StoreEditFormValues = z.infer<typeof storeEditFormSchema>;

export const createManagerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
  storeId: z
    .string()
    .trim()
    .toLowerCase()
    .regex(OBJECT_ID_REGEX, "Select an active store"),
});

export type CreateManagerFormValues = z.infer<typeof createManagerFormSchema>;

export const reassignManagerFormSchema = z.object({
  storeId: z
    .string()
    .trim()
    .toLowerCase()
    .regex(OBJECT_ID_REGEX, "Select an active store"),
});

export type ReassignManagerFormValues = z.infer<
  typeof reassignManagerFormSchema
>;

export const updateManagerStatusFormSchema = z.object({
  status: z.enum(["active", "inactive"]),
  banReason: z
    .string()
    .trim()
    .max(200, "Reason must be at most 200 characters")
    .optional(),
});

export type UpdateManagerStatusFormValues = z.infer<
  typeof updateManagerStatusFormSchema
>;

// ── Customers ──────────────────────────────────────────────────────────────

export const updateCustomerStatusFormSchema = z.object({
  status: z.enum(["active", "banned"]),
  banReason: z
    .string()
    .trim()
    .max(250, "Ban reason must be at most 250 characters")
    .refine(
      (value) => value === "" || value.length >= 3,
      "Ban reason must be at least 3 characters if provided"
    )
    .optional(),
});

export type UpdateCustomerStatusFormValues = z.infer<
  typeof updateCustomerStatusFormSchema
>;

// ── Categories ─────────────────────────────────────────────────────────────

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(100, "Category name must be at most 100 characters"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug must be at least 2 characters")
    .max(100, "Slug must be at most 100 characters")
    .regex(
      SLUG_REGEX,
      "Slug must contain only lowercase letters, numbers, and single hyphens"
    ),
  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters")
    .optional(),
  imageUrl: optionalHttpUrl,
  bannerUrl: optionalHttpUrl,
  status: z.enum(["active", "inactive"]),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

// ── Global Products ────────────────────────────────────────────────────────

const SKU_REGEX = /^[A-Z0-9]+(?:[-_][A-Z0-9]+)*$/;
const DECIMAL_PATTERN = /^\d+(?:\.\d+)?$/;

export const PRODUCT_UNIT_OPTIONS = [
  "piece",
  "kg",
  "gram",
  "litre",
  "ml",
  "pack",
  "dozen",
] as const;

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(150, "Product name must be at most 150 characters"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug must be at least 2 characters")
    .max(120, "Slug must be at most 120 characters")
    .regex(
      SLUG_REGEX,
      "Slug must contain only lowercase letters, numbers, and single hyphens"
    ),
  sku: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, "SKU must be at least 3 characters")
    .max(64, "SKU must be at most 64 characters")
    .regex(
      SKU_REGEX,
      "SKU must contain only uppercase letters, numbers, hyphens, and underscores"
    ),
  brand: z
    .string()
    .trim()
    .max(100, "Brand must be at most 100 characters")
    .optional(),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be at most 2000 characters")
    .optional(),
  categoryId: z
    .string()
    .trim()
    .toLowerCase()
    .regex(OBJECT_ID_REGEX, "Select a valid category"),
  unit: z.enum(PRODUCT_UNIT_OPTIONS),
  unitPrice: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || DECIMAL_PATTERN.test(v),
      "Must be a non-negative decimal"
    )
    .refine((v) => {
      if (v === "") return true;
      const [, f] = v.split(".");
      return f === undefined || f.length <= 2;
    }, "At most 2 decimal places")
    .optional(),
  status: z.enum(["active", "inactive", "archived"]),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const assignStoreProductFormSchema = z.object({
  storeId: z
    .string()
    .trim()
    .toLowerCase()
    .regex(OBJECT_ID_REGEX, "Select an active store"),
  sellingPrice: z
    .string()
    .trim()
    .min(1, "Selling price is required")
    .refine((v) => DECIMAL_PATTERN.test(v), "Must be a non-negative decimal")
    .refine((v) => {
      const [, f] = v.split(".");
      return f === undefined || f.length <= 2;
    }, "At most 2 decimal places"),
  costPrice: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || DECIMAL_PATTERN.test(v),
      "Must be a non-negative decimal"
    )
    .refine((v) => {
      if (v === "") return true;
      const [, f] = v.split(".");
      return f === undefined || f.length <= 2;
    }, "At most 2 decimal places")
    .optional(),
  stockQuantity: z
    .string()
    .trim()
    .min(1, "Stock quantity is required")
    .refine((v) => DECIMAL_PATTERN.test(v), "Must be a non-negative decimal")
    .refine((v) => {
      const [, f] = v.split(".");
      return f === undefined || f.length <= 3;
    }, "At most 3 decimal places"),
  lowStockThreshold: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || DECIMAL_PATTERN.test(v),
      "Must be a non-negative decimal"
    )
    .refine((v) => {
      if (v === "") return true;
      const [, f] = v.split(".");
      return f === undefined || f.length <= 3;
    }, "At most 3 decimal places")
    .optional(),
  availability: z.enum(["available", "out_of_stock", "unavailable"]),
  isFeatured: z.boolean(),
});

export type AssignStoreProductFormValues = z.infer<
  typeof assignStoreProductFormSchema
>;
