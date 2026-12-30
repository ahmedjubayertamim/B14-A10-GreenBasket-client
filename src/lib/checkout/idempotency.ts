import type { CartView } from "@/types/domain";

const STORAGE_KEY_PREFIX = "greenbasket:checkout-key:";

interface StoredCheckoutAttempt {
  key: string;
  fingerprint: string;
  customerId: string;
}

/**
 * Backend accepts 8-128 characters from [A-Za-z0-9._:-].
 * UUIDv4 satisfies this constraint and is unique per checkout attempt.
 */
const generateKey = (): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  return `gb-${Date.now()}-${Math.random().toString(36).slice(2, 14)}`;
};

const storageKey = (customerId: string): string =>
  `${STORAGE_KEY_PREFIX}${customerId}`;

const memoryAttempts = new Map<string, StoredCheckoutAttempt>();

const readAttempt = (customerId: string): StoredCheckoutAttempt | null => {
  const inMemory = memoryAttempts.get(customerId);
  if (inMemory) {
    return inMemory;
  }

  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.sessionStorage.getItem(storageKey(customerId));
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<StoredCheckoutAttempt>;
    if (
      typeof parsed.key === "string" &&
      typeof parsed.fingerprint === "string" &&
      parsed.customerId === customerId
    ) {
      memoryAttempts.set(customerId, parsed as StoredCheckoutAttempt);
      return parsed as StoredCheckoutAttempt;
    }
  } catch {
    // Ignore corrupt or unavailable session storage and start a fresh attempt.
  }

  return null;
};

const writeAttempt = (attempt: StoredCheckoutAttempt): void => {
  memoryAttempts.set(attempt.customerId, attempt);
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.sessionStorage.setItem(
      storageKey(attempt.customerId),
      JSON.stringify(attempt)
    );
  } catch {
    // Idempotency still holds in-memory via an unchanged key during this page session.
  }
};

export const clearCheckoutKey = (customerId: string): void => {
  memoryAttempts.delete(customerId);
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.sessionStorage.removeItem(storageKey(customerId));
  } catch {
    // No-op when storage is unavailable.
  }
};

/**
 * Identifies the exact cart snapshot being checked out. Changing the cart
 * starts a new idempotency key; retrying the same cart reuses the key.
 */
export const buildCartFingerprint = (cart: CartView): string =>
  JSON.stringify({
    updatedAt: cart.updatedAt,
    itemCount: cart.itemCount,
    totalQuantity: cart.totalQuantity,
    subtotal: cart.subtotal,
    storeGroups: cart.storeGroups.map((group) => ({
      storeId: group.storeId,
      subtotal: group.subtotal,
      items: group.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    })),
  });

/**
 * Returns the existing Idempotency-Key for an unchanged pending checkout
 * attempt, or generates and persists a new one for a new attempt.
 */
export function getOrCreateCheckoutKey(
  customerId: string,
  fingerprint: string
): string {
  const stored = readAttempt(customerId);
  if (stored && stored.fingerprint === fingerprint) {
    return stored.key;
  }

  const key = generateKey();
  writeAttempt({ key, fingerprint, customerId });
  return key;
}
