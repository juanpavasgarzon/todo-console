import type { Task } from "../entities/task.entity.ts";
import type { Priority } from "../value-objects/priority.vo.ts";

/**
 * Data required to create a new todo in the repository.
 * Passed directly to {@link ITaskRepository.save}.
 */
export interface CreateTaskData {
  /** Human-readable description of the todo. */
  title: string;
  /** Urgency level for the todo. */
  priority: Priority;
  /** Optional target completion date. */
  dueDate?: Date;
  /** Arbitrary labels attached to the todo. */
  tags: string[];
}

/**
 * Abstract contract for todo persistence.
 *
 * All methods are synchronous because the underlying storage
 * (SQLite via FFI) operates synchronously. Implementations must
 * satisfy this interface to be used with the application's use cases.
 *
 * @example
 * ```typescript
 * // Injected into a use case:
 * class AddTaskUseCase {
 *   constructor(private readonly repo: ITaskRepository) {}
 *
 *   execute(data: CreateTaskData): Task {
 *     return this.repo.save(data);
 *   }
 * }
 * ```
 */
export interface ITaskRepository {
  /**
   * Returns all todos sorted by status (pending first),
   * then by priority, then by id ascending.
   */
  findAll(): Task[];

  /**
   * Finds a single todo by its numeric id.
   *
   * @param id - The todo's unique identifier.
   * @returns The matching {@link Task}, or `null` if not found.
   */
  findById(id: number): Task | null;

  /**
   * Returns all pending (not done) todos sorted by priority then id.
   */
  findPending(): Task[];

  /**
   * Returns all completed todos sorted by id descending.
   */
  findCompleted(): Task[];

  /**
   * Persists a new todo and returns the saved entity with its assigned id.
   *
   * @param data - The fields needed to create the todo.
   * @returns The newly created {@link Task} with a database-assigned id.
   */
  save(data: CreateTaskData): Task;

  /**
   * Persists changes to an existing todo (e.g. done flag, priority).
   *
   * @param task - The updated {@link Task} to write back to storage.
   */
  update(task: Task): void;

  /**
   * Permanently removes a todo by id.
   *
   * @param id - The unique identifier of the todo to delete.
   */
  delete(id: number): void;

  /**
   * Permanently removes all completed todos.
   *
   * @returns The number of todos that were deleted.
   */
  deleteCompleted(): number;
}
