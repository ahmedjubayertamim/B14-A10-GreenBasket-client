import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

/**
 * Mirrors backend access control statements in `server/src/config/permissions.ts`.
 * UI checks are for UX only; the Express backend enforces all authorization.
 */
const statement = {
  ...defaultStatements,
  store: ["create", "read", "update", "delete"],
  product: ["create", "read", "update", "delete"],
  category: ["create", "read", "update", "delete"],
  inventory: ["read", "update"],
  order: ["create", "read", "update", "cancel"],
} as const;

export const ac = createAccessControl(statement);

export const adminRole = ac.newRole({
  ...adminAc.statements,
  store: ["create", "read", "update", "delete"],
  product: ["create", "read", "update", "delete"],
  category: ["create", "read", "update", "delete"],
  inventory: ["read", "update"],
  order: ["create", "read", "update", "cancel"],
});

export const storeManagerRole = ac.newRole({
  store: ["read", "update"],
  product: ["create", "read", "update"],
  category: ["read"],
  inventory: ["read", "update"],
  order: ["read", "update"],
});

export const customerRole = ac.newRole({
  product: ["read"],
  category: ["read"],
  order: ["create", "read", "cancel"],
});
