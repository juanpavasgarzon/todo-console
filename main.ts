// Composition Root — wires all layers together. No business logic here.
import { SqliteTaskRepository } from "./src/infrastructure/sqlite/sqlite-task.repository.ts";
import { AddTaskUseCase } from "./src/application/use-cases/add-task.use-case.ts";
import { ListTasksUseCase } from "./src/application/use-cases/list-tasks.use-case.ts";
import { MarkDoneUseCase } from "./src/application/use-cases/mark-done.use-case.ts";
import { MarkUndoneUseCase } from "./src/application/use-cases/mark-undone.use-case.ts";
import { RemoveTaskUseCase } from "./src/application/use-cases/remove-task.use-case.ts";
import { ClearDoneUseCase } from "./src/application/use-cases/clear-done.use-case.ts";
import { GetStatsUseCase } from "./src/application/use-cases/get-stats.use-case.ts";
import { AddCommand } from "./src/presentation/cli/commands/add.command.ts";
import { ListCommand } from "./src/presentation/cli/commands/list.command.ts";
import { DoneCommand } from "./src/presentation/cli/commands/done.command.ts";
import { UndoCommand } from "./src/presentation/cli/commands/undo.command.ts";
import { RemoveCommand } from "./src/presentation/cli/commands/remove.command.ts";
import { ClearCommand } from "./src/presentation/cli/commands/clear.command.ts";
import { StatsCommand } from "./src/presentation/cli/commands/stats.command.ts";
import { CliRouter } from "./src/presentation/cli/router.ts";

// Infrastructure
const home = Deno.env.get("HOME") ?? ".";
const repository = new SqliteTaskRepository(`${home}/.deno-todos.db`);
globalThis.addEventListener("unload", () => repository.close());

// Use Cases
const addTask = new AddTaskUseCase(repository);
const listTasks = new ListTasksUseCase(repository);
const markDone = new MarkDoneUseCase(repository);
const markUndone = new MarkUndoneUseCase(repository);
const removeTask = new RemoveTaskUseCase(repository);
const clearDone = new ClearDoneUseCase(repository);
const getStats = new GetStatsUseCase(repository);

// Router
const router = new CliRouter();
router
  .register(["add"], new AddCommand(addTask))
  .register(["list", "ls"], new ListCommand(listTasks))
  .register(["done", "check"], new DoneCommand(markDone))
  .register(["undo"], new UndoCommand(markUndone))
  .register(["delete", "remove", "rm", "del"], new RemoveCommand(removeTask))
  .register(["clear"], new ClearCommand(clearDone))
  .register(["stats"], new StatsCommand(getStats));

router.dispatch(Deno.args);
