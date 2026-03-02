import type { ParsedArgs } from "../args.parser.ts";
import type { RemoveTaskUseCase } from "../../../application/use-cases/remove-task.use-case.ts";
import { requirePositiveInt } from "../../../shared/utils/validation.utils.ts";
import { success, error } from "../../display/renderer.ts";
import { c } from "../../display/colors.ts";

/**
 * CLI command that permanently deletes a todo item.
 *
 * Accepts a numeric todo ID as a positional argument and delegates to
 * {@link RemoveTaskUseCase}. Prints an error if the ID is invalid or the
 * todo is not found. Registered under the aliases `delete`, `remove`,
 * `rm`, and `del`.
 *
 * @example
 * ```bash
 * deno task todo delete 2
 * # ✓ Removed todo 2: "Buy milk"
 * ```
 */
export class RemoveCommand {
  readonly help = `
${c.bold}${c.cyan}remove${c.reset} — Permanently delete a todo item

${c.bold}Usage:${c.reset}
  deno task todo remove <id>

${c.bold}Aliases:${c.reset}  ${c.gray}delete, rm, del${c.reset}

${c.bold}Examples:${c.reset}
  deno task todo remove 3
  deno task todo rm 3
`;

  /** @param useCase - Use case instance injected at composition root. */
  constructor(private readonly useCase: RemoveTaskUseCase) {}

  /**
   * Executes the remove command with the provided parsed arguments.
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
      success(`Removed todo ${todo.id}: "${todo.title}"`);
    } catch (e) {
      error((e as Error).message);
    }
  }
}
