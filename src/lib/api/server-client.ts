import { cookies } from "next/headers";

import { apiRequest, type ApiRequestOptions } from "./client";

/**
 * Serializes incoming Next.js request cookies into a `Cookie` header string
 * for forwarding HTTP-only Better Auth session cookies from Server Components
 * and Route Handlers to the Express backend origin.
 */
export async function getForwardedCookieHeader(): Promise<string> {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");
}

/**
 * Server-side API request helper that explicitly forwards the incoming
 * browser cookies to the Express API.
 */
export async function serverApiRequest<T>(
  path: string,
  options: Omit<ApiRequestOptions, "cookieHeader"> = {}
): Promise<T> {
  const cookieHeader = await getForwardedCookieHeader();
  return apiRequest<T>(path, {
    ...options,
    cookieHeader: cookieHeader || undefined,
    cache: options.cache ?? "no-store",
  });
}
