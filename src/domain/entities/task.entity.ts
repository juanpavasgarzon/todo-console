import type { Priority } from "../value-objects/priority.vo.ts";
import { todayIso } from "../../shared/utils/date.utils.ts";

/**
 * Core domain entity representing a single todo item.
 *
 * The entity is **immutable** — all fields are `readonly`.
 * State changes (e.g. marking done) return a new `Task` instance
 * via {@link Task.withDone}, preserving immutability.
 *
 * @example
 * ```typescript
 * const task = new Task(1, "Fix bug", false, "high", new Date(), undefined, []);
 *
 * const completed = task.withDone(true);
 * console.log(completed.done); // true
 * console.log(task.done);      // false — original unchanged
 * ```
 */
export class Task {
  /**
   * @param id        - Unique auto-incremented identifier from the database.
   * @param title     - Human-readable description of the todo.
   * @param done      - Whether the todo has been completed.
   * @param priority  - Urgency level: `"high"`, `"medium"`, or `"low"`.
   * @param createdAt - Timestamp of when the todo was first created.
   * @param dueDate   - Optional target completion date.
   * @param tags      - Arbitrary labels attached to the todo.
   */
  constructor(
    public readonly id: number,
    public readonly title: string,
    public readonly done: boolean,
    public readonly priority: Priority,
    public readonly createdAt: Date,
    public readonly dueDate: Date | undefined,
    public readonly tags: readonly string[],
  ) {}

  /**
   * Returns a new `Task` with the `done` field updated.
   * The original instance is not modified.
   *
   * @param done - The new completion state to apply.
   * @returns A new `Task` instance with all fields preserved except `done`.
   *
   * @example
   * ```typescript
   * const task    = new Task(1, "Write tests", false, "medium", new Date(), undefined, []);
   * const checked = task.withDone(true);
   *
   * console.log(checked.done); // true
   * console.log(task.done);    // false
   * ```
   */
  withDone(done: boolean): Task {
    return new Task(
      this.id,
      this.title,
      done,
      this.priority,
      this.createdAt,
      this.dueDate,
      this.tags,
    );
  }

  /**
   * Whether the todo is past its due date and not yet completed.
   * Always `false` if there is no due date or the todo is already done.
   *
   * @example
   * ```typescript
   * const overdue = new Task(1, "Old task", false, "high", new Date(), new Date("2020-01-01"), []);
   * console.log(overdue.isOverdue); // true
   * ```
   */
  get isOverdue(): boolean {
    if (!this.dueDate || this.done) {
      return false;
    }

    const today = new Date(todayIso());
    return this.dueDate < today;
  }

  /**
   * Whether the todo's due date is today (UTC).
   * Always `false` if no due date is set.
   *
   * @example
   * ```typescript
   * const today = new Date().toISOString().slice(0, 10);
   * const task  = new Task(1, "Meeting", false, "medium", new Date(), new Date(today), []);
   * console.log(task.isDueToday); // true
   * ```
   */
  get isDueToday(): boolean {
    if (!this.dueDate) {
      return false;
    }

    return this.dueDate.toISOString().slice(0, 10) === todayIso();
  }
}
