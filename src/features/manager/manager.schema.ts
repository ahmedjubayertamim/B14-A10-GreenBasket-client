import { z } from "zod";

const DECIMAL_PATTERN = /^\d+(?:\.\d+)?$/;
const MAX_INTEGER_DIGITS = 12;
const PRICE_MAX_SCALE = 2;
const QUANTITY_MAX_SCALE = 3;

const nonNegativeDecimal = (label: string, maxScale: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .refine(
      (value) => DECIMAL_PATTERN.test(value),
      `${label} must be a non-negative decimal number`
    )
    .refine((value) => {
      const [intPart = ""] = value.split(".");
      const normalized = intPart.replace(/^0+(?=\d)/, "");
      return normalized.length <= MAX_INTEGER_DIGITS;
    }, `${label} exceeds maximum allowed digits`)
    .refine((value) => {
      const [, fracPart] = value.split(".");
      return fracPart === undefined || fracPart.length <= maxScale;
    }, `${label} can have at most ${maxScale} decimal places`);

export const storeProductPricingSchema = z.object({
  sellingPrice: nonNegativeDecimal("Selling price", PRICE_MAX_SCALE),
  costPrice: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || DECIMAL_PATTERN.test(value),
      "Cost price must be a non-negative decimal number"
    )
    .refine((value) => {
      if (value === "") return true;
      const [, fracPart] = value.split(".");
      return fracPart === undefined || fracPart.length <= PRICE_MAX_SCALE;
    }, `Cost price can have at most ${PRICE_MAX_SCALE} decimal places`)
    .optional(),
});

export type StoreProductPricingFormValues = z.infer<
  typeof storeProductPricingSchema
>;

export const storeProductInventorySchema = z.object({
  stockQuantity: nonNegativeDecimal("Stock quantity", QUANTITY_MAX_SCALE),
  lowStockThreshold: nonNegativeDecimal(
    "Low stock threshold",
    QUANTITY_MAX_SCALE
  ),
});

export type StoreProductInventoryFormValues = z.infer<
  typeof storeProductInventorySchema
>;

export const updateOrderStatusFormSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "preparing",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ]),
  reason: z
    .string()
    .trim()
    .max(250, "Reason must be at most 250 characters")
    .refine(
      (value) => value === "" || value.length >= 3,
      "Reason must be at least 3 characters if provided"
    )
    .optional(),
});

export type UpdateOrderStatusFormValues = z.infer<
  typeof updateOrderStatusFormSchema
>;
