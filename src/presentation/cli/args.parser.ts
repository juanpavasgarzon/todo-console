/**
 * Represents the parsed result of a CLI argument array.
 *
 * - `positional` — non-flag tokens in order (e.g. the title words after `add`)
 * - `flags` — single-value flags (`--priority high` → `{ priority: "high" }`)
 *             or boolean flags (`--all` → `{ all: true }`)
 * - `lists` — repeatable flags (`--tag foo --tag bar` → `{ tag: ["foo", "bar"] }`)
 */
export interface ParsedArgs {
  /** Ordered list of non-flag arguments. */
  positional: string[];
  /** Single-value or boolean flags keyed by flag name (without `--`). */
  flags: Record<string, string | true>;
  /** Repeatable flags keyed by flag name; each value is an array of strings. */
  lists: Record<string, string[]>;
}

/**
 * Flag names that may appear multiple times and accumulate into an array.
 * All other flags are treated as single-value or boolean.
 */
const REPEATABLE_FLAGS = new Set(["tag"]);

/**
 * Parses a raw CLI argument array into a structured {@link ParsedArgs} object.
 *
 * Tokens that start with `--` are treated as flags. If the next token is a
 * non-flag value it is consumed as the flag's value; otherwise the flag is
 * stored as `true`. Tokens listed in {@link REPEATABLE_FLAGS} are accumulated
 * into arrays inside `lists`.
 *
 * @param args - Raw argument tokens (typically a slice of `Deno.args`).
 * @returns A `ParsedArgs` object with `positional`, `flags`, and `lists`.
 *
 * @example
 * ```typescript
 * parseArgs(["Buy milk", "--priority", "high", "--tag", "shop", "--tag", "home"]);
 * // {
 * //   positional: ["Buy milk"],
 * //   flags:      { priority: "high" },
 * //   lists:      { tag: ["shop", "home"] }
 * // }
 * ```
 */
export function parseArgs(args: string[]): ParsedArgs {
  const positional: string[] = [];
  const flags: Record<string, string | true> = {};
  const lists: Record<string, string[]> = {};

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "-h") {
      flags["help"] = true;
    } else if (args[i].startsWith("--")) {
      const key = args[i].slice(2);
      const next = args[i + 1];
      if (next && !next.startsWith("--")) {
        if (REPEATABLE_FLAGS.has(key)) {
          lists[key] = [...(lists[key] ?? []), next];
        } else {
          flags[key] = next;
        }
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(args[i]);
    }
  }

  return { positional, flags, lists };
}

/**
 * Returns the string value of a single-value flag, or `undefined` if the flag
 * is absent or was parsed as a boolean `true`.
 *
 * @param args - The parsed argument object.
 * @param key - Flag name without the `--` prefix.
 * @returns The flag's string value, or `undefined`.
 *
 * @example
 * ```typescript
 * const parsed = parseArgs(["--priority", "high"]);
 * getString(parsed, "priority"); // "high"
 * getString(parsed, "due");      // undefined
 * ```
 */
export function getString(args: ParsedArgs, key: string): string | undefined {
  const val = args.flags[key];
  return typeof val === "string" ? val : undefined;
}

/**
 * Returns the accumulated string array for a repeatable flag, or an empty
 * array if the flag was never supplied.
 *
 * @param args - The parsed argument object.
 * @param key - Flag name without the `--` prefix (e.g. `"tag"`).
 * @returns An array of string values; empty if the flag was not supplied.
 *
 * @example
 * ```typescript
 * const parsed = parseArgs(["--tag", "deno", "--tag", "backend"]);
 * getList(parsed, "tag"); // ["deno", "backend"]
 * getList(parsed, "foo"); // []
 * ```
 */
export function getList(args: ParsedArgs, key: string): string[] {
  return args.lists[key] ?? [];
}

/**
 * Returns `true` if a boolean flag is present in the parsed arguments,
 * regardless of whether it carries a value.
 *
 * @param args - The parsed argument object.
 * @param key - Flag name without the `--` prefix (e.g. `"all"`).
 * @returns `true` if the flag was supplied, `false` otherwise.
 *
 * @example
 * ```typescript
 * const parsed = parseArgs(["--all"]);
 * hasFlag(parsed, "all");  // true
 * hasFlag(parsed, "done"); // false
 * ```
 */
export function hasFlag(args: ParsedArgs, key: string): boolean {
  return key in args.flags;
}
