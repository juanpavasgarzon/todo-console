# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
deno task todo <command>   # run the CLI
deno task dev              # run with --watch (auto-restart on file change)
deno task test             # run all tests in src/
deno task build            # compile to dist/todo binary
deno task install          # build + install to ~/.local/bin/todo
deno task uninstall        # remove ~/.local/bin/todo and ~/.local/bin/todo-bin
deno check main.ts         # type-check without running
```

All tasks require `--allow-ffi` because `@db/sqlite` uses native FFI. On first run it downloads a native SQLite library (~2 MB). Data is persisted at `~/.deno-todos.db`.

## Installer

`install.sh` installs a pre-built binary — **Deno is not required to run it**. It installs two files into `~/.local/bin/`:

- `todo-bin` — the compiled Deno binary (self-contained, no runtime dependency)
- `todo` — a thin POSIX sh wrapper: `exec env TZ=UTC "$REAL_PATH" "$@"`

**Do not use `exec TZ=UTC ...`** in the wrapper — inline env assignments before `exec` are not supported by POSIX `/bin/sh` and silently fail, causing the next argument to be interpreted as a separate shell command.

### Developer workflow

```bash
deno task install          # build for current platform, then install
deno task build:all        # cross-compile all platforms → dist/
```

### Client distribution (no Deno needed)

Share a package containing `install.sh` + `INSTALL.md` + the `dist/` folder. The client runs:

```bash
bash install.sh            # auto-detects OS/arch, installs from dist/
bash install.sh ./my-bin   # or pass a specific binary path
bash install.sh --uninstall
```

Ensure `~/.local/bin` is in `PATH` (the installer prints setup instructions if it is not).

## Architecture

Clean Architecture with four strict layers. Dependencies only flow inward:

```text
Presentation → Application → Domain ← Infrastructure
```

**Domain** (`src/domain/`) — no external dependencies

- `entities/task.entity.ts` — immutable `Task` class; mutation via `withDone()` which returns a new instance. Business rules (`isOverdue`, `isDueToday`) are computed getters.
- `value-objects/priority.vo.ts` — `Priority` const object (`"high"|"medium"|"low"`) + `parsePriority()` that throws on invalid input.
- `repositories/task.repository.interface.ts` — `ITaskRepository` interface (sync, not async — SQLite FFI is synchronous).

**Application** (`src/application/`) — depends only on domain

- `use-cases/` — one class per operation, each takes `ITaskRepository` via constructor injection and exposes a single `execute()` method. Use cases throw `Error` on not-found; callers handle display.
- `dtos/` — plain interfaces for input (`CreateTaskDto`) and output (`TaskStatsDto`).

**Infrastructure** (`src/infrastructure/sqlite/`) — implements domain interface

- `SqliteTaskRepository` — the only concrete repository. SQLite table is named `todos`. Priority sorting happens at the SQL level via a `CASE` expression, not in application code. `Statement.run()` returns `number` (changes count); use `db.lastInsertRowId` and `db.changes` on the `Database` object after mutations.

**Presentation** (`src/presentation/`) — depends on application and domain

- `display/colors.ts` — ANSI escape codes object `c`.
- `display/renderer.ts` — all `console.log` calls live here. The `HELP` string and `renderTodo()`, `renderStats()`, `success()`, `error()`, `info()` functions.
- `cli/args.parser.ts` — `ParsedArgs` interface + `parseArgs()`. The `--tag` flag is repeatable (stored in `lists`); all other flags are single-value (stored in `flags`). The short flag `-h` is normalized to `flags.help = true`.
- `cli/router.ts` — `CliRouter` maps command name strings → `CliCommand` instances. `help`/`--help`/`-h` and unknown commands show the global help. `CliCommand` has an optional `readonly help?: string`; when parsed args contain `help`, `dispatch()` prints that string (falls back to global `HELP`).
- `cli/commands/` — one class per command, constructor-injected use case, calls renderer for output. Each class exposes a `readonly help` string for per-command `-h` output.

**Shared** (`src/shared/utils/`) — zero dependencies, used by any layer

- `date.utils.ts` — `isValidDate()`, `toDisplayDate()`, `todayIso()`
- `validation.utils.ts` — `requirePositiveInt()` (throws on invalid)

**`main.ts`** — composition root only. Instantiates `SqliteTaskRepository`, wires all use cases and commands, registers them in `CliRouter`, calls `router.dispatch(Deno.args)`. No business logic.

## Adding a New Command

1. Create use case in `src/application/use-cases/` with `constructor(private repo: ITaskRepository)` + `execute()`.
2. Create command class in `src/presentation/cli/commands/` — validate with shared utils, call use case, render with `renderer.ts`. Add a `readonly help` string for per-command `-h` output.
3. Register in `main.ts`: instantiate use case → instantiate command → `.register(["name", ...aliases], command)`.
4. Add to `HELP` string in `src/presentation/display/renderer.ts` and document in `USAGE.md`.

## Coding Standards

### Documentation

- Every exported class, interface, function, and constant **must** have a JSDoc comment.
- Use `@param`, `@returns`, `@throws` tags for all non-trivial parameters and return values.
- Include at least one `@example` block (using a fenced ` ```typescript ` or ` ```bash ` code block) on every exported class and every public method where the usage is not self-evident.
- Private/internal helpers that are non-trivial should also have a JSDoc comment.

### Control Flow

- **Always use full block braces** for `if`, `else`, `for`, `while`, and `switch` bodies — even single-statement bodies.

  ```typescript
  // ✗ Forbidden
  if (condition) return;
  for (const x of list) doSomething(x);

  // ✓ Required
  if (condition) {
    return;
  }
  for (const x of list) {
    doSomething(x);
  }
  ```

### Type Safety

- **Never use `any`**. Use precise types, interfaces, or `unknown` with type-narrowing.
- Define typed contracts (interfaces / type aliases) for all data shapes that cross layer boundaries (DTOs, repository rows, parsed args, etc.).
- Prefer `as ConcreteType` casts only when the runtime guarantee is clear (e.g. `JSON.parse(…) as string[]`); document why with a comment if non-obvious.
