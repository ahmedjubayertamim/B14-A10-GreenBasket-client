import { z } from "zod";

/**
 * Mirrors cancelOrderSchema in server/src/modules/orders/order.validation.ts.
 * Reason is optional, but if supplied it must be 3-250 trimmed characters.
 */
export const cancelOrderReasonSchema = z
  .string()
  .trim()
  .max(250, "Cancellation reason must be at most 250 characters")
  .refine(
    (value) => value.length === 0 || value.length >= 3,
    "Cancellation reason must be at least 3 characters"
  );
