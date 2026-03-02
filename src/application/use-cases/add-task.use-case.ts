import type { ITaskRepository } from "../../domain/repositories/task.repository.interface.ts";
import type { Task } from "../../domain/entities/task.entity.ts";
import type { CreateTaskDto } from "../dtos/create-task.dto.ts";

/**
 * Use case responsible for creating and persisting a new todo item.
 *
 * Trims the title before saving and converts the optional ISO date string
 * to a `Date` object. Delegates persistence to {@link ITaskRepository.save}.
 *
 * @example
 * ```typescript
 * const useCase = new AddTaskUseCase(repository);
 *
 * const todo = useCase.execute({
 *   title: "Fix critical bug",
 *   priority: "high",
 *   dueDate: "2026-03-10",
 *   tags: ["backend"],
 * });
 *
 * console.log(todo.id);    // assigned by the database
 * console.log(todo.title); // "Fix critical bug"
 * ```
 */
export class AddTaskUseCase {
  /**
   * @param repository - Storage implementation that satisfies {@link ITaskRepository}.
   */
  constructor(private readonly repository: ITaskRepository) {}

  /**
   * Creates a new todo from the provided DTO and persists it.
   *
   * @param dto - Validated input data from the presentation layer.
   * @returns The newly created {@link Task} with a database-assigned id.
   *
   * @example
   * ```typescript
   * const todo = useCase.execute({
   *   title: "  Write tests  ", // leading/trailing spaces are trimmed
   *   priority: "medium",
   *   tags: ["deno", "testing"],
   * });
   * console.log(todo.title); // "Write tests"
   * ```
   */
  execute(dto: CreateTaskDto): Task {
    return this.repository.save({
      title: dto.title.trim(),
      priority: dto.priority,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      tags: dto.tags,
    });
  }
}
