import { c } from "./colors.ts";
import type { Task } from "../../domain/entities/task.entity.ts";
import { Priority } from "../../domain/value-objects/priority.vo.ts";
import type { TaskStatsDto } from "../../application/dtos/task-stats.dto.ts";

/**
 * Returns the ANSI color code associated with a priority level.
 * High → red, Medium → yellow, Low → blue.
 *
 * @param p - The priority value to map to a color.
 * @returns An ANSI escape sequence string.
 */
function priorityColor(p: Priority): string {
  return p === Priority.High ? c.red : p === Priority.Medium ? c.yellow : c.blue;
}

/**
 * Builds a colored priority badge string, e.g. `[HIGH]`, `[ MED]`, `[ LOW]`.
 *
 * @param p - The priority value.
 * @returns A formatted, colorized badge string.
 */
function priorityBadge(p: Priority): string {
  const col = priorityColor(p);
  const label = p === Priority.High ? "HIGH" : p === Priority.Medium ? " MED" : " LOW";
  return `${col}${c.bold}[${label}]${c.reset}`;
}

/**
 * Builds a colorized due-date indicator string for a todo.
 * Returns an empty string if the task has no due date.
 *
 * - Overdue  → red `⚠ YYYY-MM-DD`
 * - Due today → yellow `◉ today`
 * - Upcoming  → cyan `◎ YYYY-MM-DD`
 *
 * @param task - The task whose due date to format.
 * @returns A colorized due-date string, or `""` if no due date is set.
 */
function dueBadge(task: Task): string {
  if (!task.dueDate) {
    return "";
  }

  const dateStr = task.dueDate.toISOString().slice(0, 10);

  if (task.isOverdue) {
    return `  ${c.red}⚠ ${dateStr}${c.reset}`;
  }

  if (task.isDueToday) {
    return `  ${c.yellow}◉ today${c.reset}`;
  }

  return `  ${c.cyan}◎ ${dateStr}${c.reset}`;
}

/**
 * Prints a single todo row to stdout with colorized id, checkbox,
 * priority badge, title (struck-through if done), due date, and tags.
 *
 * The ID is right-aligned in a 3-character column with no `#` prefix so
 * users can copy the number directly into `done`, `undo`, or `delete`.
 *
 * @param task - The todo to render.
 *
 * @example
 * ```typescript
 * renderTodo(task);
 * //   1 [ ] [HIGH] Fix critical bug  ⚠ 2026-03-01  #backend
 * ```
 */
export function renderTodo(task: Task): void {
  const id = `${c.bold}${String(task.id).padStart(3, " ")}${c.reset}`;
  const checkbox = task.done ? `${c.green}[✓]${c.reset}` : `${c.white}[ ]${c.reset}`;
  const title = task.done
    ? `${c.dim}${c.strike}${task.title}${c.reset}`
    : task.title;
  const badge = priorityBadge(task.priority);
  const due = dueBadge(task);
  const tags = task.tags.length
    ? `  ${task.tags.map((t) => `${c.magenta}#${t}${c.reset}`).join(" ")}`
    : "";

  console.log(`  ${id} ${checkbox} ${badge} ${title}${due}${tags}`);
}

/**
 * Prints the column label row for the todo list table.
 *
 * Labels are sized to align exactly with {@link renderTodo} column widths:
 * - `ID` (3 chars) — the numeric ID used with `done`, `undo`, `delete`
 * - `St.` (3 chars) — done/pending status checkbox
 * - `Prior.` (6 chars) — priority badge
 * - `Title` — task title, due date, and tags
 *
 * @example
 * ```typescript
 * renderColumnHeader();
 * //    ID  St.  Prior.  Title
 * ```
 */
export function renderColumnHeader(): void {
  console.log(`  ${c.gray} ID  St.  Prior.  Title${c.reset}`);
}

/**
 * Prints a bold cyan section header followed by a gray divider line.
 *
 * @param text - The header text to display.
 *
 * @example
 * ```typescript
 * renderHeader("Pending (3)");
 * // (blank line)
 * // Pending (3)
 * // ──────────
 * ```
 */
export function renderHeader(text: string): void {
  console.log(`\n${c.bold}${c.cyan}${text}${c.reset}`);
  console.log(`${c.gray}${"─".repeat(text.length)}${c.reset}`);
}

/**
 * Prints a green success message prefixed with `✓`.
 *
 * @param msg - The message to display.
 *
 * @example
 * ```typescript
 * success('Added todo #1: "Fix bug"');
 * // ✓ Added todo #1: "Fix bug"
 * ```
 */
export function success(msg: string): void {
  console.log(`${c.green}✓${c.reset} ${msg}`);
}

/**
 * Prints a red error message prefixed with `✗` to stderr.
 *
 * @param msg - The error message to display.
 *
 * @example
 * ```typescript
 * error("Todo title is required.");
 * // ✗ Todo title is required.
 * ```
 */
export function error(msg: string): void {
  console.error(`${c.red}✗${c.reset} ${msg}`);
}

/**
 * Prints a cyan informational message prefixed with `ℹ`.
 *
 * @param msg - The message to display.
 *
 * @example
 * ```typescript
 * info("No pending todos. Well done!");
 * // ℹ No pending todos. Well done!
 * ```
 */
export function info(msg: string): void {
  console.log(`${c.cyan}ℹ${c.reset} ${msg}`);
}

/**
 * Renders a full statistics panel: an ASCII progress bar and per-priority
 * done/total counts.
 *
 * @param stats - Aggregated stats produced by `GetStatsUseCase`.
 *
 * @example
 * ```typescript
 * renderStats({ total: 5, done: 2, pending: 3, byPriority: { ... } });
 * // Todo Statistics
 * // ───────────────
 * //   Progress  ████████░░░░░░░░░░░░░░░░ 40% (2/5)
 * //   high    2/2 done
 * //   medium  0/2 done
 * //   low     0/1 done
 * ```
 */
export function renderStats(stats: TaskStatsDto): void {
  const pct = stats.total === 0 ? 0 : Math.round((stats.done / stats.total) * 100);
  const barLen = 24;
  const filled = Math.round((pct / 100) * barLen);
  const bar =
    `${c.green}${"█".repeat(filled)}${c.gray}${"░".repeat(barLen - filled)}${c.reset}`;

  renderHeader("Todo Statistics");
  console.log(`  Progress  ${bar} ${c.bold}${pct}%${c.reset} (${stats.done}/${stats.total})`);
  console.log();

  const priorities: Priority[] = [Priority.High, Priority.Medium, Priority.Low];
  for (const p of priorities) {
    const { total, done } = stats.byPriority[p];
    console.log(`  ${priorityColor(p)}${p.padEnd(6)}${c.reset}  ${done}/${total} done`);
  }
  console.log();
}

export const HELP = `
${c.bold}${c.cyan}deno-todo${c.reset} — A minimal CLI todo manager

${c.bold}Usage:${c.reset}
  deno task todo <command> [options]

${c.bold}Commands:${c.reset}
  ${c.green}add${c.reset} <title> [options]     Add a new todo
    ${c.gray}--priority high|medium|low  (default: medium)
    --due YYYY-MM-DD            Set due date
    --tag <tag>                 Add a tag (repeatable)${c.reset}

  ${c.green}list${c.reset} [--done] [--all]      List todos (default: pending only)
  ${c.green}done${c.reset} <id>                  Mark todo as done
  ${c.green}undo${c.reset} <id>                  Mark todo as pending
  ${c.green}delete${c.reset} <id>               Delete a todo  ${c.gray}(aliases: remove, rm, del)${c.reset}
  ${c.green}clear${c.reset}                      Delete all completed todos
  ${c.green}stats${c.reset}                      Show statistics

${c.bold}Examples:${c.reset}
  deno task todo add "Fix critical bug" --priority high --due 2026-03-10
  deno task todo add "Write tests" --priority medium --tag deno
  deno task todo list
  deno task todo done 1
  deno task todo delete 2
  deno task todo stats

${c.gray}Run deno task todo <command> -h for command-specific help.${c.reset}
`;
