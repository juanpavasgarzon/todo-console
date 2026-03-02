/**
 * ANSI escape code constants used for terminal output styling.
 *
 * Import `c` and compose sequences to colorize CLI output without
 * any external dependencies.
 *
 * @example
 * ```typescript
 * import { c } from "./colors.ts";
 *
 * console.log(`${c.green}${c.bold}✓ Done${c.reset}`);
 * console.log(`${c.red}✗ Error${c.reset}`);
 * ```
 */
export const c = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  strike: "\x1b[9m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  gray: "\x1b[90m",
} as const;
