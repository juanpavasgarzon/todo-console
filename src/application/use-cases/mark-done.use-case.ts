import type { ITaskRepository } from "../../domain/repositories/task.repository.interface.ts";
import type { Task } from "../../domain/entities/task.entity.ts";

/**
 * Use case responsible for marking a todo as completed.
 *
 * Uses {@link Task.withDone} to return a new immutable instance
 * before persisting the change via the repository.
 *
 * @example
 * ```typescript
 * const useCase = new MarkDoneUseCase(repository);
 *
 * const updated = useCase.execute(3);
 * console.log(updated.done); // true
 * ```
 */
export class MarkDoneUseCase {
  /**
   * @param repository - Storage implementation that satisfies {@link ITaskRepository}.
   */
  constructor(private readonly repository: ITaskRepository) {}

  /**
   * Marks the todo with the given id as done and persists the change.
   *
   * @param id - The unique identifier of the todo to complete.
   * @returns The updated {@link Task} with `done` set to `true`.
   * @throws {Error} If no todo with the given `id` exists.
   *
   * @example
   * ```typescript
   * const todo = useCase.execute(1);
   * console.log(todo.done); // true
   *
   * useCase.execute(999); // throws Error: "Todo #999 not found"
   * ```
   */
  execute(id: number): Task {
    const task = this.repository.findById(id);

    if (!task) {
      throw new Error(`Todo #${id} not found`);
    }

    const updated = task.withDone(true);
    this.repository.update(updated);
    return updated;
  }
}
