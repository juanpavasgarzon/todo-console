import type { Priority } from "../../domain/value-objects/priority.vo.ts";

/**
 * Input data transfer object for creating a new todo.
 * Produced by the CLI presentation layer and consumed by {@link AddTaskUseCase}.
 *
 * Note: `dueDate` is a plain string (YYYY-MM-DD) here. Conversion to `Date`
 * happens inside the use case before calling the repository.
 *
 * @example
 * ```typescript
 * const dto: CreateTaskDto = {
 *   title: "Fix critical bug",
 *   priority: "high",
 *   dueDate: "2026-03-10",
 *   tags: ["backend", "urgent"],
 * };
 * ```
 */
export interface CreateTaskDto {
  /** Human-readable description of the todo. Must not be empty after trimming. */
  title: string;
  /** Urgency level — one of `"high"`, `"medium"`, or `"low"`. */
  priority: Priority;
  /** Optional due date in `YYYY-MM-DD` format. */
  dueDate?: string;
  /** Arbitrary labels, may be empty. */
  tags: string[];
}
