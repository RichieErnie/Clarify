const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Format a monetary amount as USD, e.g. 2400 -> "$2,400.00". */
export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

/**
 * Due dates are stored at UTC midnight — the `<input type="date">` hands back a
 * "YYYY-MM-DD" string, which `new Date(...)` parses as UTC, and the edit form
 * round-trips it via `toISOString()`. So we format in UTC too: otherwise a host
 * west of UTC would render (and a user would read) the day *before* the one they
 * picked. Centralized here so every surface formats a date the same way.
 */
const fullDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** Format a date as e.g. "25 Aug 2026" (UTC). */
export function formatDate(date: Date): string {
  return fullDateFormatter.format(date);
}

/** Format a date compactly as e.g. "25 Aug" (UTC) — for dense lists. */
export function formatShortDate(date: Date): string {
  return shortDateFormatter.format(date);
}
