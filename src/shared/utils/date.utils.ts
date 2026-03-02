/**
 * Validates that a string matches `YYYY-MM-DD` format and is a parseable date.
 *
 * @param value - The string to validate.
 * @returns `true` if valid ISO date, `false` otherwise.
 *
 * @example
 * ```typescript
 * isValidDate("2026-03-10"); // → true
 * isValidDate("2026-13-01"); // → false (invalid month)
 * isValidDate("10/03/2026"); // → false (wrong format)
 * ```
 */
export function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value));
}

/**
 * Formats a `Date` to an ISO date string (`YYYY-MM-DD`) using explicit UTC
 * field accessors so the result is always UTC-correct regardless of the
 * system timezone.
 *
 * @param date - The date to format.
 * @returns Date string in `YYYY-MM-DD` format.
 *
 * @example
 * ```typescript
 * toDisplayDate(new Date("2026-03-10T12:00:00Z")); // → "2026-03-10"
 * ```
 */
export function toDisplayDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Returns today's date as `YYYY-MM-DD` in UTC using explicit UTC field
 * accessors so the result is consistent across all system timezones.
 *
 * @returns Today's ISO date string.
 *
 * @example
 * ```typescript
 * todayIso(); // → "2026-03-01"
 * ```
 */
export function todayIso(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
