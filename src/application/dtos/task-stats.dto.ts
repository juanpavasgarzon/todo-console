import type { Priority } from "../../domain/value-objects/priority.vo.ts";

/**
 * Completion counts for todos of a single priority level.
 *
 * @example
 * ```typescript
 * const stats: PriorityStats = { total: 5, done: 3 };
 * const completionRate = stats.done / stats.total; // 0.6
 * ```
 */
export interface PriorityStats {
  /** Total number of todos at this priority level. */
  total: number;
  /** Number of completed todos at this priority level. */
  done: number;
}

/**
 * Output data transfer object for the stats command.
 * Produced by {@link GetStatsUseCase} and consumed by the renderer.
 *
 * @example
 * ```typescript
 * const dto: TaskStatsDto = {
 *   total: 10,
 *   done: 4,
 *   pending: 6,
 *   byPriority: {
 *     high:   { total: 3, done: 2 },
 *     medium: { total: 5, done: 2 },
 *     low:    { total: 2, done: 0 },
 *   },
 * };
 * ```
 */
export interface TaskStatsDto {
  /** Total number of todos across all priorities. */
  total: number;
  /** Number of completed todos across all priorities. */
  done: number;
  /** Number of pending (not done) todos across all priorities. */
  pending: number;
  /** Per-priority breakdown of total and done counts. */
  byPriority: Record<Priority, PriorityStats>;
}
