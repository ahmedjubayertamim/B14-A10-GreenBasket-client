import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { getForwardedCookieHeader } from "@/lib/api/server-client";
import { publicEnv } from "@/lib/env";
import type { SessionUser } from "@/types/domain";

export interface ServerAuthSession {
  user: SessionUser;
  session: {
    id: string;
    userId: string;
    expiresAt: string;
  };
}

/**
 * Fetches the current Better Auth session on the server by forwarding the
 * incoming browser Cookie header directly to the Express auth origin.
 * Returns `null` when unauthenticated or when cookies are absent.
 */
export async function getServerSession(): Promise<ServerAuthSession | null> {
  const cookieHeader = await getForwardedCookieHeader();
  if (!cookieHeader) {
    return null;
  }

  try {
    const response = await fetch(
      `${publicEnv.NEXT_PUBLIC_AUTH_URL}${API_ENDPOINTS.auth.getSession}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Cookie: cookieHeader,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as ServerAuthSession | null;
    if (!data?.user?.id || !data?.session?.id) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}
