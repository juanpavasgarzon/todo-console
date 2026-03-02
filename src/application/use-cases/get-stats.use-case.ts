import type { ITaskRepository } from "../../domain/repositories/task.repository.interface.ts";
import type { TaskStatsDto } from "../dtos/task-stats.dto.ts";
import { Priority } from "../../domain/value-objects/priority.vo.ts";

/**
 * Use case responsible for computing completion statistics across all todos.
 *
 * Aggregates totals and done-counts for each priority level and returns
 * the result as a {@link TaskStatsDto} for the presentation layer to render.
 *
 * @example
 * ```typescript
 * const useCase = new GetStatsUseCase(repository);
 * const stats   = useCase.execute();
 *
 * console.log(`${stats.done}/${stats.total} done`);
 * console.log(stats.byPriority.high); // { total: 3, done: 2 }
 * ```
 */
export class GetStatsUseCase {
  /**
   * @param repository - Storage implementation that satisfies {@link ITaskRepository}.
   */
  constructor(private readonly repository: ITaskRepository) {}

  /**
   * Computes and returns aggregated todo statistics.
   *
   * @returns A {@link TaskStatsDto} containing overall and per-priority counts.
   *
   * @example
   * ```typescript
   * const stats = useCase.execute();
   * // {
   * //   total: 10, done: 4, pending: 6,
   * //   byPriority: { high: { total: 3, done: 2 }, ... }
   * // }
   * ```
   */
  execute(): TaskStatsDto {
    const tasks = this.repository.findAll();

    const byPriority: TaskStatsDto["byPriority"] = {
      [Priority.High]: { total: 0, done: 0 },
      [Priority.Medium]: { total: 0, done: 0 },
      [Priority.Low]: { total: 0, done: 0 },
    };

    for (const task of tasks) {
      byPriority[task.priority].total++;

      if (task.done) {
        byPriority[task.priority].done++;
      }
    }

    const done = tasks.filter((t) => t.done).length;

    return {
      total: tasks.length,
      done,
      pending: tasks.length - done,
      byPriority,
    };
  }
}
