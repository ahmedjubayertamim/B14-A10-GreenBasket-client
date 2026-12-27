import { z } from "zod";

const normalizeOrigin = (url: string): string => url.replace(/\/+$/, "");

const publicEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z
    .url()
    .default("http://localhost:5000")
    .transform(normalizeOrigin),
  NEXT_PUBLIC_AUTH_URL: z
    .url()
    .default("http://localhost:5000")
    .transform(normalizeOrigin),
  NEXT_PUBLIC_APP_URL: z
    .url()
    .default("http://localhost:3000")
    .transform(normalizeOrigin),
});

/**
 * Public (browser-safe) environment configuration.
 * Only NEXT_PUBLIC_* variables are read here; secrets must never be exposed
 * to client bundles.
 */
const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || undefined,
  NEXT_PUBLIC_AUTH_URL: process.env.NEXT_PUBLIC_AUTH_URL || undefined,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || undefined,
});

if (!parsed.success) {
  throw new Error(
    `Invalid frontend environment configuration: ${JSON.stringify(
      parsed.error.flatten().fieldErrors
    )}`
  );
}

export const publicEnv = parsed.data;
