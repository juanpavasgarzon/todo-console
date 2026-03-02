import { Database } from "@db/sqlite";
import type {
  CreateTaskData,
  ITaskRepository,
} from "../../domain/repositories/task.repository.interface.ts";
import { Task } from "../../domain/entities/task.entity.ts";
import type { Priority } from "../../domain/value-objects/priority.vo.ts";

/**
 * Shape of a raw row returned by the SQLite `todos` table.
 * SQLite stores booleans as integers (0/1) and arrays as JSON strings.
 */
interface TaskRow {
  id: number;
  title: string;
  /** SQLite boolean: `0` = pending, `1` = done. */
  done: number;
  priority: string;
  created_at: string;
  due_date: string | null;
  /** JSON-encoded string array, e.g. `'["deno","testing"]'`. */
  tags: string;
}

/**
 * SQL `CASE` expression that maps priority strings to sort order integers.
 * Used in `ORDER BY` clauses to sort high → medium → low.
 */
const PRIORITY_ORDER = `CASE priority
  WHEN 'high'   THEN 1
  WHEN 'medium' THEN 2
  WHEN 'low'    THEN 3
  ELSE 4
END`;

/**
 * SQLite implementation of {@link ITaskRepository}.
 *
 * Uses `@db/sqlite` (FFI-based) for synchronous database access.
 * The database file is created on first instantiation if it does not exist.
 * Call {@link SqliteTaskRepository.close} when the process exits to flush
 * WAL and release the file lock.
 *
 * @example
 * ```typescript
 * const repo = new SqliteTaskRepository(`${Deno.env.get("HOME")}/.deno-todos.db`);
 * globalThis.addEventListener("unload", () => repo.close());
 *
 * const task = repo.save({ title: "Fix bug", priority: "high", tags: [] });
 * console.log(task.id); // auto-assigned by SQLite
 * ```
 */
export class SqliteTaskRepository implements ITaskRepository {
  private readonly db: Database;

  /**
   * Opens (or creates) the SQLite database at `dbPath` and ensures
   * the `todos` table exists.
   *
   * @param dbPath - Absolute path to the `.db` file.
   */
  constructor(dbPath: string) {
    this.db = new Database(dbPath);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS todos (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        title      TEXT    NOT NULL,
        done       INTEGER NOT NULL DEFAULT 0,
        priority   TEXT    NOT NULL DEFAULT 'medium',
        created_at TEXT    NOT NULL,
        due_date   TEXT,
        tags       TEXT    NOT NULL DEFAULT '[]'
      )
    `);
  }

  /**
   * Closes the underlying SQLite connection.
   * Should be called on process exit via `globalThis.addEventListener("unload", ...)`.
   */
  close(): void {
    this.db.close();
  }

  /**
   * Maps a raw database row to a domain {@link Task} entity.
   * Converts the SQLite integer boolean and JSON tags string to their proper types.
   *
   * @param row - A raw row from the `todos` table.
   * @returns A fully constructed {@link Task} instance.
   */
  private toTask(row: TaskRow): Task {
    return new Task(
      row.id,
      row.title,
      row.done === 1,
      row.priority as Priority,
      new Date(row.created_at),
      row.due_date ? new Date(row.due_date) : undefined,
      JSON.parse(row.tags) as string[],
    );
  }

  /**
   * Returns all todos sorted by: pending first, then priority, then id ascending.
   */
  findAll(): Task[] {
    return this.db
      .prepare(`SELECT * FROM todos ORDER BY done ASC, ${PRIORITY_ORDER}, id ASC`)
      .all<TaskRow>()
      .map((r) => this.toTask(r));
  }

  /**
   * Finds a todo by its primary key.
   *
   * @param id - The todo's numeric id.
   * @returns The matching {@link Task}, or `null` if not found.
   */
  findById(id: number): Task | null {
    const row = this.db
      .prepare("SELECT * FROM todos WHERE id = ?")
      .get<TaskRow>(id);

    return row ? this.toTask(row) : null;
  }

  /**
   * Returns all pending todos sorted by priority then id ascending.
   */
  findPending(): Task[] {
    return this.db
      .prepare(`SELECT * FROM todos WHERE done = 0 ORDER BY ${PRIORITY_ORDER}, id ASC`)
      .all<TaskRow>()
      .map((r) => this.toTask(r));
  }

  /**
   * Returns all completed todos sorted by id descending (most recently completed first).
   */
  findCompleted(): Task[] {
    return this.db
      .prepare("SELECT * FROM todos WHERE done = 1 ORDER BY id DESC")
      .all<TaskRow>()
      .map((r) => this.toTask(r));
  }

  /**
   * Inserts a new todo row and returns the saved entity.
   *
   * Uses `db.lastInsertRowId` (on the `Database` object, not on the `Statement`)
   * to retrieve the auto-assigned id after insertion.
   *
   * @param data - Fields for the new todo.
   * @returns The persisted {@link Task} with its database-assigned id.
   */
  save(data: CreateTaskData): Task {
    this.db
      .prepare(
        `INSERT INTO todos (title, priority, created_at, due_date, tags)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(
        data.title,
        data.priority,
        new Date().toISOString(),
        data.dueDate?.toISOString().slice(0, 10) ?? null,
        JSON.stringify(data.tags),
      );

    return this.findById(this.db.lastInsertRowId)!;
  }

  /**
   * Overwrites the `done`, `priority`, `due_date`, and `tags` fields for a todo.
   *
   * @param task - The {@link Task} entity containing updated values.
   */
  update(task: Task): void {
    this.db
      .prepare(
        `UPDATE todos SET done = ?, priority = ?, due_date = ?, tags = ? WHERE id = ?`,
      )
      .run(
        task.done ? 1 : 0,
        task.priority,
        task.dueDate?.toISOString().slice(0, 10) ?? null,
        JSON.stringify([...task.tags]),
        task.id,
      );
  }

  /**
   * Permanently removes a single todo by id.
   *
   * @param id - The unique identifier of the todo to delete.
   */
  delete(id: number): void {
    this.db.prepare("DELETE FROM todos WHERE id = ?").run(id);
  }

  /**
   * Deletes all rows where `done = 1`.
   * Uses `db.changes` (on the `Database` object) to get the affected row count.
   *
   * @returns The number of todos that were deleted.
   */
  deleteCompleted(): number {
    this.db.prepare("DELETE FROM todos WHERE done = 1").run();
    return this.db.changes;
  }
}
