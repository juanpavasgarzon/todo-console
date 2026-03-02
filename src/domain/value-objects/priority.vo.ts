/**
 * Allowed priority levels for a todo item.
 * Used both as a value object and a union type throughout the application.
 *
 * @example
 * ```typescript
 * import { Priority } from "./priority.vo.ts";
 *
 * const p: Priority = Priority.High; // "high"
 * ```
 */
export const Priority = {
  High: "high",
  Medium: "medium",
  Low: "low",
} as const;

/**
 * Union type derived from the Priority value object.
 * Represents all valid priority string literals: `"high" | "medium" | "low"`.
 */
export type Priority = typeof Priority[keyof typeof Priority];

/**
 * Parses a raw string into a validated {@link Priority} value.
 * Throws if the value is not one of the accepted literals.
 *
 * @param value - Raw string to parse (e.g. from CLI input).
 * @returns The matched `Priority` value.
 * @throws {Error} If `value` is not `"high"`, `"medium"`, or `"low"`.
 *
 * @example
 * ```typescript
 * parsePriority("high");   // → "high"
 * parsePriority("urgent"); // throws Error: Invalid priority "urgent"...
 * ```
 */
export function parsePriority(value: string): Priority {
  const valid = Object.values(Priority) as Priority[];

  if (valid.includes(value as Priority)) {
    return value as Priority;
  }

  throw new Error(`Invalid priority "${value}". Valid values: high, medium, low`);
}
