/**
 * Parses a string as a positive integer, throwing a descriptive error if
 * the value is not a valid whole number greater than zero.
 *
 * @param value - Raw string to parse (e.g. from CLI positional arguments).
 * @param label - Human-readable field name used in the error message.
 * @returns The parsed positive integer.
 * @throws {Error} If `value` is not a positive integer.
 *
 * @example
 * ```typescript
 * requirePositiveInt("3");           // → 3
 * requirePositiveInt("3", "Todo ID") // → 3
 * requirePositiveInt("0");           // throws: "ID must be a positive integer. Got: "0""
 * requirePositiveInt("abc");         // throws: "ID must be a positive integer. Got: "abc""
 * ```
 */
export function requirePositiveInt(value: string, label = "ID"): number {
  const n = Number(value);

  if (!Number.isInteger(n) || n <= 0) {
    throw new Error(`${label} must be a positive integer. Got: "${value}"`);
  }

  return n;
}
