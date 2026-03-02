import type { ParsedArgs } from "../args.parser.ts";
import { hasFlag } from "../args.parser.ts";
import type { ListTasksUseCase } from "../../../application/use-cases/list-tasks.use-case.ts";
import type { ListFilter } from "../../../application/use-cases/list-tasks.use-case.ts";
import { renderTodo, renderHeader, renderColumnHeader, info } from "../../display/renderer.ts";
import { c } from "../../display/colors.ts";

/**
 * CLI command that lists todo items, optionally filtered by status.
 *
 * Without flags, only pending todos are shown. Use `--done` to show only
 * completed todos, or `--all` to show both pending and completed todos
 * grouped under separate headers.
 *
 * @example
 * ```bash
 * deno task todo list           # pending only
 * deno task todo list --done    # completed only
 * deno task todo list --all     # all todos grouped by status
 * ```
 */
export class ListCommand {
  readonly help = `
${c.bold}${c.cyan}list${c.reset} — List todo items

${c.bold}Usage:${c.reset}
  deno task todo list [options]

${c.bold}Options:${c.reset}
  ${c.gray}--done   Show completed todos only
  --all    Show all todos (pending + completed)${c.reset}

${c.bold}Examples:${c.reset}
  deno task todo list
  deno task todo list --done
  deno task todo list --all
`;

  /** @param useCase - Use case instance injected at composition root. */
  constructor(private readonly useCase: ListTasksUseCase) {}

  /**
   * Executes the list command with the provided parsed arguments.
   *
   * Determines the filter from `--all` / `--done` flags (defaulting to
   * `"pending"`), delegates to {@link ListTasksUseCase}, and renders the
   * results grouped into pending and completed sections.
   *
   * @param args - Parsed CLI arguments from the argument parser.
   */
  execute(args: ParsedArgs): void {
    const filter: ListFilter = hasFlag(args, "all")
      ? "all"
      : hasFlag(args, "done")
      ? "done"
      : "pending";

    const todos = this.useCase.execute(filter);

    if (todos.length === 0) {
      info(
        filter === "done"
          ? "No completed todos."
          : filter === "all"
          ? "No todos yet. Add one with: deno task todo add <title>"
          : "No pending todos. Well done!",
      );
      return;
    }

    const pending = todos.filter((t) => !t.done);
    const done = todos.filter((t) => t.done);

    if (pending.length > 0) {
      renderHeader(`Pending (${pending.length})`);
      renderColumnHeader();
      for (const t of pending) {
        renderTodo(t);
      }
    }

    if (done.length > 0) {
      renderHeader(`Completed (${done.length})`);
      renderColumnHeader();
      for (const t of done) {
        renderTodo(t);
      }
    }

    console.log();
  }
}
