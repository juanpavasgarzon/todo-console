import type { ITaskRepository } from "../../domain/repositories/task.repository.interface.ts";
import type { Task } from "../../domain/entities/task.entity.ts";

/**
 * Use case responsible for permanently deleting a single todo by id.
 *
 * The deleted todo is returned so the presentation layer can display
 * a confirmation message with its title.
 *
 * @example
 * ```typescript
 * const useCase = new RemoveTaskUseCase(repository);
 *
 * const removed = useCase.execute(4);
 * console.log(`Deleted: "${removed.title}"`);
 * ```
 */
export class RemoveTaskUseCase {
  /**
   * @param repository - Storage implementation that satisfies {@link ITaskRepository}.
   */
  constructor(private readonly repository: ITaskRepository) {}

  /**
   * Deletes the todo with the given id and returns it for display purposes.
   *
   * @param id - The unique identifier of the todo to delete.
   * @returns The deleted {@link Task} as it existed before removal.
   * @throws {Error} If no todo with the given `id` exists.
   *
   * @example
   * ```typescript
   * const todo = useCase.execute(3);
   * console.log(todo.title); // "Old task"
   *
   * useCase.execute(999); // throws Error: "Todo #999 not found"
   * ```
   */
  execute(id: number): Task {
    const task = this.repository.findById(id);

    if (!task) {
      throw new Error(`Todo #${id} not found`);
    }

    this.repository.delete(id);
    return task;
  }
}
