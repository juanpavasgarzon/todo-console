import type { ParsedArgs } from "../args.parser.ts";
import { getString, getList } from "../args.parser.ts";
import type { AddTaskUseCase } from "../../../application/use-cases/add-task.use-case.ts";
import { parsePriority } from "../../../domain/value-objects/priority.vo.ts";
import { isValidDate } from "../../../shared/utils/date.utils.ts";
import { success, error } from "../../display/renderer.ts";
import { c } from "../../display/colors.ts";

/**
 * CLI command that creates a new todo item.
 *
 * Reads the title from positional arguments, validates the priority and
 * optional due date, then delegates to {@link AddTaskUseCase}.
 *
 * @example
 * ```bash
 * deno task todo add "Fix critical bug" --priority high --due 2026-03-10 --tag backend
 * # ✓ Added todo 1: "Fix critical bug"
 * ```
 */
export class AddCommand {
  readonly help = `
${c.bold}${c.cyan}add${c.reset} — Create a new todo item

${c.bold}Usage:${c.reset}
  deno task todo add <title> [options]

${c.bold}Options:${c.reset}
  ${c.gray}--priority high|medium|low   Priority level (default: medium)
  --due YYYY-MM-DD             Due date in YYYY-MM-DD format
  --tag <tag>                  Tag label (repeatable)${c.reset}

${c.bold}Examples:${c.reset}
  deno task todo add "Fix critical bug" --priority high --due 2026-03-10
  deno task todo add "Write tests" --priority medium --tag deno --tag backend
`;

  /** @param useCase - Use case instance injected at composition root. */
  constructor(private readonly useCase: AddTaskUseCase) {}

  /**
   * Executes the add command with the provided parsed arguments.
   *
   * Validates that a title is present, that the priority is one of
   * `high|medium|low`, and that the due date (if supplied) is a valid
   * `YYYY-MM-DD` string. Prints an error and returns early on any
   * validation failure.
   *
   * @param args - Parsed CLI arguments from the argument parser.
   */
  execute(args: ParsedArgs): void {
    const title = args.positional.join(" ").trim();
    if (!title) {
      error("Todo title is required.");
      return;
    }

    const priorityArg = getString(args, "priority") ?? "medium";
    let priority;
    try {
      priority = parsePriority(priorityArg);
    } catch (e) {
      error((e as Error).message);
      return;
    }

    const dueDate = getString(args, "due");
    if (dueDate && !isValidDate(dueDate)) {
      error(`Invalid date "${dueDate}". Use format: YYYY-MM-DD`);
      return;
    }

    const todo = this.useCase.execute({
      title,
      priority,
      dueDate,
      tags: getList(args, "tag"),
    });

    success(`Added todo ${todo.id}: "${todo.title}"`);
  }
}
