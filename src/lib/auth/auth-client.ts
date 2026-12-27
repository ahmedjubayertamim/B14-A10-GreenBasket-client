"use client";

import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { publicEnv } from "@/lib/env";
import {
  ac,
  adminRole,
  customerRole,
  storeManagerRole,
} from "./permissions";

/**
 * Better Auth React client configured for a separate backend origin.
 * Uses HTTP-only session cookies (`credentials: "include"`). Never stores
 * authentication tokens in localStorage or sessionStorage.
 */
export const authClient = createAuthClient({
  baseURL: publicEnv.NEXT_PUBLIC_AUTH_URL,
  basePath: "/api/auth",
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    adminClient({
      ac,
      roles: {
        admin: adminRole,
        store_manager: storeManagerRole,
        customer: customerRole,
      },
    }),
  ],
});

export const { useSession, signIn, signUp, signOut } = authClient;
