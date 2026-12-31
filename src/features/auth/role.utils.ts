import type { SessionUser, UserRole } from "@/types/domain";

const VALID_ROLES: ReadonlySet<string> = new Set<UserRole>([
  "admin",
  "store_manager",
  "customer",
]);

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && VALID_ROLES.has(value);
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "admin":
      return "Admin";
    case "store_manager":
      return "Store Manager";
    case "customer":
      return "Customer";
  }
}

export function getDefaultRouteForRole(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "store_manager":
      return "/manager";
    case "customer":
      return "/account";
  }
}

/**
 * Normalizes a Better Auth user payload into a typed `SessionUser`.
 * Returns `null` if the payload is missing required identity fields or has an
 * unrecognized role so the UI fails closed.
 */
export function normalizeSessionUser(rawUser: unknown): SessionUser | null {
  if (!rawUser || typeof rawUser !== "object") {
    return null;
  }

  const candidate = rawUser as Record<string, unknown>;
  const id = typeof candidate.id === "string" ? candidate.id : null;
  const name = typeof candidate.name === "string" ? candidate.name : "";
  const email = typeof candidate.email === "string" ? candidate.email : "";
  const role = isUserRole(candidate.role) ? candidate.role : null;

  if (!id || !email || !role) {
    return null;
  }

  return {
    id,
    name: name || email,
    email,
    role,
    storeId:
      typeof candidate.storeId === "string" && candidate.storeId.length > 0
        ? candidate.storeId
        : null,
    approvalStatus:
      candidate.approvalStatus === "pending" ||
      candidate.approvalStatus === "approved" ||
      candidate.approvalStatus === "rejected"
        ? candidate.approvalStatus
        : null,
    banned: candidate.banned === true,
    banReason:
      typeof candidate.banReason === "string" ? candidate.banReason : null,
    banExpires:
      candidate.banExpires instanceof Date
        ? candidate.banExpires.toISOString()
        : typeof candidate.banExpires === "string"
          ? candidate.banExpires
          : null,
  };
}

/**
 * Validates an internal redirect target from query params to prevent open
 * redirect vulnerabilities.
 */
export function getSafeRedirectPath(
  rawPath: string | null | undefined
): string | null {
  if (!rawPath || typeof rawPath !== "string") {
    return null;
  }

  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return null;
  }

  // Block redirecting back to auth entry pages.
  if (trimmed === "/login" || trimmed === "/register") {
    return null;
  }

  return trimmed;
}

export function canAccessRoute(role: UserRole, path: string): boolean {
  if (path.startsWith("/admin")) {
    return role === "admin";
  }
  if (path.startsWith("/manager")) {
    return role === "store_manager";
  }
  if (path.startsWith("/account") || path.startsWith("/cart")) {
    return role === "customer";
  }
  return true;
}

/**
 * Maps Better Auth OAuth callback error codes (`?error=...`) to safe,
 * user-facing messages.
 */
export function getOAuthErrorMessage(errorCode: string | null | undefined): string | null {
  if (!errorCode || typeof errorCode !== "string") {
    return null;
  }

  switch (errorCode.trim().toLowerCase()) {
    case "access_denied":
      return "Google sign-in was cancelled. Please try again when you are ready.";
    case "account_not_linked":
      return "An account with this email already exists. Please sign in with your email and password first.";
    case "unable_to_create_user":
      return "Unable to create your account with Google. Please try again or register with email.";
    case "state_mismatch":
    case "please_restart_the_process":
    case "oauth_code_verification_failed":
      return "Your sign-in session expired. Please try continuing with Google again.";
    case "account_suspended":
      return "Your account is currently suspended. Please contact support.";
    case "oauth_failed":
      return "Unable to complete Google sign-in. Please try again.";
    default:
      return "Google sign-in could not be completed. Please try again or use your email and password.";
  }
}

/**
 * Extracts a safe, user-facing error message from a Better Auth client error.
 */
export function getAuthErrorMessage(
  error: unknown,
  fallback = "Authentication request failed. Please try again."
): string {
  if (error && typeof error === "object") {
    const candidate = error as { message?: unknown; statusText?: unknown };
    if (
      typeof candidate.message === "string" &&
      candidate.message.trim().length > 0
    ) {
      return candidate.message;
    }
    if (
      typeof candidate.statusText === "string" &&
      candidate.statusText.trim().length > 0
    ) {
      return candidate.statusText;
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
