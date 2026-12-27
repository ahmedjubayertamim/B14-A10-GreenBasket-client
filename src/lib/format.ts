const DECIMAL_STRING_REGEX = /^-?\d+(?:\.\d+)?$/;

/**
 * Formats an exact decimal string (from MongoDB Decimal128) as a BDT price
 * string without converting through IEEE-754 floating-point math.
 */
export function formatCurrency(value: string, currency = "BDT"): string {
  const trimmed = value.trim();
  if (!DECIMAL_STRING_REGEX.test(trimmed)) {
    return `${currency} ${trimmed}`;
  }

  const negative = trimmed.startsWith("-");
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  const [wholeRaw, fracRaw = ""] = unsigned.split(".");
  const whole = wholeRaw.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const frac = fracRaw.padEnd(2, "0").slice(0, 2);
  const symbol = currency === "BDT" ? "৳" : `${currency} `;

  return `${negative ? "-" : ""}${symbol}${whole}.${frac}`;
}

/**
 * Formats an ISO timestamp string for UI display.
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}
