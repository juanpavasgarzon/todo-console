import type { ParsedArgs } from "../args.parser.ts";
import type { MarkDoneUseCase } from "../../../application/use-cases/mark-done.use-case.ts";
import { requirePositiveInt } from "../../../shared/utils/validation.utils.ts";
import { success, error } from "../../display/renderer.ts";
import { c } from "../../display/colors.ts";

/**
 * CLI command that marks a todo item as done.
 *
 * Accepts a numeric todo ID as a positional argument and delegates to
 * {@link MarkDoneUseCase}. Prints an error if the ID is invalid or the
 * todo is not found.
 *
 * @example
 * ```bash
 * deno task todo done 3
 * # ✓ Todo 3 marked as done: "Write tests"
 * ```
 */
export class DoneCommand {
  readonly help = `
${c.bold}${c.cyan}done${c.reset} — Mark a todo as completed

${c.bold}Usage:${c.reset}
  deno task todo done <id>

${c.bold}Examples:${c.reset}
  deno task todo done 3
`;

  /** @param useCase - Use case instance injected at composition root. */
  constructor(private readonly useCase: MarkDoneUseCase) {}

  /**
   * Executes the done command with the provided parsed arguments.
   *
   * Validates that a positive integer ID is supplied, then calls the use
   * case. Prints an error message on validation failure or if the todo is
   * not found.
   *
   * @param args - Parsed CLI arguments from the argument parser.
   */
  execute(args: ParsedArgs): void {
    let id: number;
    try {
      id = requirePositiveInt(args.positional[0] ?? "", "Todo ID");
    } catch (e) {
      error((e as Error).message);
      return;
    }

    try {
      const todo = this.useCase.execute(id);
      success(`Todo ${todo.id} marked as done: "${todo.title}"`);
    } catch (e) {
      error((e as Error).message);
    }
  }
}
