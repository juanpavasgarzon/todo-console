import type { ITaskRepository } from "../../domain/repositories/task.repository.interface.ts";

/**
 * Use case responsible for bulk-deleting all completed todos.
 *
 * Delegates directly to {@link ITaskRepository.deleteCompleted} and
 * returns the number of todos that were removed.
 *
 * @example
 * ```typescript
 * const useCase = new ClearDoneUseCase(repository);
 *
 * const removed = useCase.execute();
 * console.log(`Cleared ${removed} completed todos.`);
 * ```
 */
export class ClearDoneUseCase {
  /**
   * @param repository - Storage implementation that satisfies {@link ITaskRepository}.
   */
  constructor(private readonly repository: ITaskRepository) {}

  /**
   * Deletes all todos that are marked as done.
   *
   * @returns The count of todos that were permanently deleted.
   *
   * @example
   * ```typescript
   * const count = useCase.execute();
   * // count === 0 if there were no completed todos
   * ```
   */
  execute(): number {
    return this.repository.deleteCompleted();
  }
}
