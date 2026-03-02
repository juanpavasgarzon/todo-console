import type { ITaskRepository } from "../../domain/repositories/task.repository.interface.ts";
import type { Task } from "../../domain/entities/task.entity.ts";

/**
 * Use case responsible for reverting a completed todo back to pending.
 *
 * Uses {@link Task.withDone} to return a new immutable instance
 * before persisting the change via the repository.
 *
 * @example
 * ```typescript
 * const useCase = new MarkUndoneUseCase(repository);
 *
 * const reverted = useCase.execute(3);
 * console.log(reverted.done); // false
 * ```
 */
export class MarkUndoneUseCase {
  /**
   * @param repository - Storage implementation that satisfies {@link ITaskRepository}.
   */
  constructor(private readonly repository: ITaskRepository) {}

  /**
   * Sets the todo with the given id back to pending and persists the change.
   *
   * @param id - The unique identifier of the todo to revert.
   * @returns The updated {@link Task} with `done` set to `false`.
   * @throws {Error} If no todo with the given `id` exists.
   *
   * @example
   * ```typescript
   * const todo = useCase.execute(2);
   * console.log(todo.done); // false
   *
   * useCase.execute(999); // throws Error: "Todo #999 not found"
   * ```
   */
  execute(id: number): Task {
    const task = this.repository.findById(id);

    if (!task) {
      throw new Error(`Todo #${id} not found`);
    }

    const updated = task.withDone(false);
    this.repository.update(updated);
    return updated;
  }
}
