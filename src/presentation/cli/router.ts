import { parseArgs, hasFlag } from "./args.parser.ts";
import type { ParsedArgs } from "./args.parser.ts";
import { HELP } from "../display/renderer.ts";

/**
 * Contract for all CLI command handlers.
 *
 * Each command class implements this interface and receives the parsed
 * arguments produced by {@link parseArgs}.
 */
export interface CliCommand {
  /**
   * Optional per-command help text printed when the user passes `-h` or
   * `--help` after the command name (e.g. `deno task todo add -h`).
   * Falls back to the global {@link HELP} string when not defined.
   */
  readonly help?: string;

  /**
   * Executes the command with the provided parsed arguments.
   *
   * @param args - Structured arguments from the CLI parser.
   */
  execute(args: ParsedArgs): void;
}

/**
 * Maps command name strings to {@link CliCommand} instances and dispatches
 * incoming CLI arguments to the appropriate handler.
 *
 * Commands are registered with one or more name aliases. `help`, `--help`,
 * `-h`, and unrecognised commands all fall back to printing the help text.
 *
 * @example
 * ```typescript
 * const router = new CliRouter();
 * router
 *   .register("add", addCommand)
 *   .register(["delete", "rm", "del"], removeCommand);
 * router.dispatch(Deno.args);
 * ```
 */
export class CliRouter {
  private readonly commands = new Map<string, CliCommand>();

  /**
   * Registers a command under one or more name aliases.
   *
   * @param names - A single name string or an array of aliases.
   * @param command - The command instance to associate with those names.
   * @returns `this` for fluent chaining.
   *
   * @example
   * ```typescript
   * router.register(["delete", "rm", "del"], removeCommand);
   * ```
   */
  register(names: string | string[], command: CliCommand): this {
    const list = Array.isArray(names) ? names : [names];
    for (const name of list) {
      this.commands.set(name, command);
    }
    return this;
  }

  /**
   * Parses the first token as the command name and delegates to its handler.
   *
   * Falls back to printing the {@link HELP} string when:
   * - No command is provided
   * - The command is `"help"`, `"--help"`, or `"-h"`
   * - The command name is not registered
   *
   * @param rawArgs - Raw CLI tokens (e.g. `Deno.args`).
   *
   * @example
   * ```typescript
   * router.dispatch(["add", "Buy milk", "--priority", "high"]);
   * ```
   */
  dispatch(rawArgs: string[]): void {
    const [command, ...rest] = rawArgs;

    if (!command || command === "help" || command === "--help" || command === "-h") {
      console.log(HELP);
      return;
    }

    const handler = this.commands.get(command);
    if (!handler) {
      console.log(HELP);
      return;
    }

    const parsed = parseArgs(rest);
    if (hasFlag(parsed, "help")) {
      console.log(handler.help ?? HELP);
      return;
    }

    handler.execute(parsed);
  }
}
