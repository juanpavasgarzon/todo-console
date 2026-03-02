import type { ITaskRepository } from "../../domain/repositories/task.repository.interface.ts";
import type { Task } from "../../domain/entities/task.entity.ts";

/**
 * Controls which subset of todos is returned by {@link ListTasksUseCase}.
 *
 * - `"pending"` — only todos that are not yet done (default).
 * - `"done"`    — only completed todos.
 * - `"all"`     — every todo regardless of status.
 */
export type ListFilter = "pending" | "done" | "all";

/**
 * Use case responsible for retrieving todos according to a filter.
 *
 * Results are sorted at the repository level:
 * pending todos are ordered by priority (high → medium → low), then by id.
 *
 * @example
 * ```typescript
 * const useCase = new ListTasksUseCase(repository);
 *
 * const pending = useCase.execute("pending"); // default
 * const done    = useCase.execute("done");
 * const all     = useCase.execute("all");
 * ```
 */
export class ListTasksUseCase {
  /**
   * @param repository - Storage implementation that satisfies {@link ITaskRepository}.
   */
  constructor(private readonly repository: ITaskRepository) {}

  /**
   * Returns todos filtered by the given status.
   *
   * @param filter - Which todos to include. Defaults to `"pending"`.
   * @returns An array of {@link Task} objects matching the filter.
   *
   * @example
   * ```typescript
   * useCase.execute();           // pending todos only
   * useCase.execute("done");     // completed todos only
   * useCase.execute("all");      // all todos
   * ```
   */
  execute(filter: ListFilter = "pending"): Task[] {
    switch (filter) {
      case "pending": {
        return this.repository.findPending();
      }
      case "done": {
        return this.repository.findCompleted();
      }
      case "all": {
        return this.repository.findAll();
      }
    }
  }
}
