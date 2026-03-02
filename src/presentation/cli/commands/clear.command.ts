import type { ParsedArgs } from "../args.parser.ts";
import type { ClearDoneUseCase } from "../../../application/use-cases/clear-done.use-case.ts";
import { success, info } from "../../display/renderer.ts";
import { c } from "../../display/colors.ts";

/**
 * CLI command that bulk-deletes all completed todo items.
 *
 * Delegates to {@link ClearDoneUseCase} and reports how many todos were
 * removed. If there are no completed todos it prints an informational
 * message instead.
 *
 * @example
 * ```bash
 * deno task todo clear
 * # ✓ Cleared 3 completed todos.
 * ```
 */
export class ClearCommand {
  readonly help = `
${c.bold}${c.cyan}clear${c.reset} — Delete all completed todos

${c.bold}Usage:${c.reset}
  deno task todo clear
`;

  /** @param useCase - Use case instance injected at composition root. */
  constructor(private readonly useCase: ClearDoneUseCase) {}

  /**
   * Executes the clear command.
   *
   * The `_args` parameter is unused because this command takes no options,
   * but it satisfies the {@link CliCommand} interface contract.
   *
   * @param _args - Parsed CLI arguments (unused).
   */
  execute(_args: ParsedArgs): void {
    const removed = this.useCase.execute();
    if (removed === 0) {
      info("No completed todos to clear.");
    } else {
      success(`Cleared ${removed} completed todo${removed > 1 ? "s" : ""}.`);
    }
  }
}
