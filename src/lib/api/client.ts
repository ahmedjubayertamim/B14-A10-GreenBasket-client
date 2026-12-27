import { publicEnv } from "@/lib/env";
import type { ApiErrorResponse, ApiFieldError } from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly errors?: ApiFieldError[];
  readonly fieldErrors: Record<string, string>;

  constructor(
    status: number,
    message: string,
    errors?: ApiFieldError[]
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
    this.fieldErrors = (errors ?? []).reduce<Record<string, string>>(
      (acc, issue) => {
        if (issue.field && !acc[issue.field]) {
          acc[issue.field] = issue.message;
        }
        return acc;
      },
      {}
    );
  }
}

export type QueryParamValue = string | number | boolean | null | undefined;

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: Record<string, QueryParamValue>;
  /**
   * Explicit Cookie header for Server Components / SSR requests forwarding
   * incoming browser session cookies to the separate Express API origin.
   */
  cookieHeader?: string;
  idempotencyKey?: string;
}

const buildUrl = (
  path: string,
  query?: Record<string, QueryParamValue>
): string => {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${publicEnv.NEXT_PUBLIC_API_URL}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
};

const isJsonContentType = (response: Response): boolean => {
  const contentType = response.headers.get("content-type") ?? "";
  return contentType.includes("application/json");
};

const parseResponsePayload = async (response: Response): Promise<unknown> => {
  if (response.status === 204) {
    return null;
  }

  if (isJsonContentType(response)) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  return null;
};

const toApiError = (status: number, payload: unknown): ApiError => {
  if (payload && typeof payload === "object") {
    const body = payload as Partial<ApiErrorResponse>;
    const message =
      typeof body.message === "string" && body.message.trim().length > 0
        ? body.message
        : `Request failed with status ${status}`;
    const errors = Array.isArray(body.errors) ? body.errors : undefined;
    return new ApiError(status, message, errors);
  }

  return new ApiError(status, `Request failed with status ${status}`);
};

/**
 * Typed HTTP client for the GreenBasket Express REST API.
 * Always sends `credentials: "include"` so Better Auth HTTP-only session
 * cookies are included on cross-origin browser requests.
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    body,
    query,
    cookieHeader,
    idempotencyKey,
    headers: customHeaders,
    method = "GET",
    ...rest
  } = options;

  const headers = new Headers(customHeaders);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const hasBody = body !== undefined;
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (hasBody && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (cookieHeader && cookieHeader.trim().length > 0) {
    headers.set("Cookie", cookieHeader);
  }

  if (idempotencyKey) {
    headers.set("Idempotency-Key", idempotencyKey);
  }

  const response = await fetch(buildUrl(path, query), {
    ...rest,
    method,
    headers,
    credentials: "include",
    ...(hasBody && {
      body: isFormData ? (body as FormData) : JSON.stringify(body),
    }),
  });

  const payload = await parseResponsePayload(response);

  if (!response.ok) {
    throw toApiError(response.status, payload);
  }

  return payload as T;
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">
  ) => apiRequest<T>(path, { ...options, method: "POST", body }),
  patch: <T>(
    path: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, "method" | "body">
  ) => apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(
    path: string,
    options?: Omit<ApiRequestOptions, "method" | "body">
  ) => apiRequest<T>(path, { ...options, method: "DELETE" }),
};
