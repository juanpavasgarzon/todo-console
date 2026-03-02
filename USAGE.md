# deno-todo — Usage Guide

A minimal CLI todo manager built with Deno + TypeScript + SQLite.
Data is stored locally at `~/.deno-todos.db`.

---

## Quick Start

```bash
todo add "Fix critical bug" --priority high --due 2026-03-15
todo list
todo done 1
todo stats
todo -h
```

> Not installed yet? See [Installation](#installation) below.

---

## Installation

### For developers (requires Deno)

```bash
deno task install
```

Compiles the binary for your current platform and installs it to `~/.local/bin/`.

To cross-compile for distribution:

```bash
deno task build:mac-arm    # macOS Apple Silicon (M1/M2/M3/M4) → dist/todo-macos-arm64
deno task build:mac-x64    # macOS Intel                        → dist/todo-macos-x64
deno task build:linux-x64  # Linux x86-64                       → dist/todo-linux-x64
deno task build:linux-arm  # Linux ARM64                        → dist/todo-linux-arm64
deno task build:all        # all four platforms at once
```

Then share with clients:

```text
dist/
  todo-macos-arm64
  todo-macos-x64
  todo-linux-x64
  todo-linux-arm64
install.sh
INSTALL.md
```

See [`INSTALL.md`](INSTALL.md) for the client-facing guide.

### For clients (no Deno required)

You received a package containing `dist/` and `install.sh`. See [`INSTALL.md`](INSTALL.md).

```bash
bash install.sh
```

### What gets installed

| File | Location | Purpose |
| --- | --- | --- |
| `todo-bin` | `~/.local/bin/todo-bin` | Compiled binary (self-contained, no Deno needed) |
| `todo` | `~/.local/bin/todo` | Thin wrapper that sets `TZ=UTC` before running the binary |

Always run `todo`, not `todo-bin` directly.

### Uninstall

```bash
bash install.sh --uninstall
```

---

## Commands

> Examples use `todo` (installed form). From source: `deno task todo <command>`.
> Pass `-h` after any command for focused help: `todo add -h`, `todo list -h`, etc.

### `add` — Add a new todo

```bash
todo add <title> [--priority <level>] [--due <YYYY-MM-DD>] [--tag <tag>]
```

| Option | Values | Default | Description |
| --- | --- | --- | --- |
| `--priority` | `high` `medium` `low` | `medium` | Priority level |
| `--due` | `YYYY-MM-DD` | — | Due date |
| `--tag` | any string | — | Tag label (repeatable) |

```bash
todo add "Fix critical bug"
todo add "Fix critical bug"   --priority high
todo add "Submit report"      --priority high   --due 2026-03-15
todo add "Read docs"          --tag learning    --tag deno
todo add "Team meeting"       --priority medium --due 2026-03-10 --tag work
```

---

### `list` — List todos

```bash
todo list [--done | --all]
todo ls   [--done | --all]    # alias
```

| Flag | Description |
| --- | --- |
| _(none)_ | Pending todos only (default) |
| `--done` | Completed todos only |
| `--all` | All todos (pending + completed) |

```bash
todo list
todo list --done
todo list --all
```

Pending todos are sorted by priority: **high → medium → low**.

Due date indicators:

- `⚠ YYYY-MM-DD` — overdue (red)
- `◉ today` — due today (yellow)
- `◎ YYYY-MM-DD` — upcoming (cyan)

---

### `done` — Mark a todo as completed

```bash
todo done <id>
todo check <id>    # alias
```

```bash
todo done 1
todo check 3
```

---

### `undo` — Mark a todo as pending again

```bash
todo undo <id>
```

```bash
todo undo 2
```

---

### `delete` — Delete a todo permanently

```bash
todo delete <id>
todo remove <id>    # alias
todo rm <id>        # alias
todo del <id>       # alias
```

```bash
todo delete 2
todo rm 3
```

---

### `clear` — Delete all completed todos

```bash
todo clear
```

Removes every todo marked as done. Cannot be undone.

```bash
todo clear
# ✓ Cleared 3 completed todos.
```

---

### `stats` — Show statistics

```bash
todo stats
```

```text
Todo Statistics
───────────────
  Progress  ████████░░░░░░░░░░░░░░░░ 33% (2/6)

  high    2/3 done
  medium  0/2 done
  low     0/1 done
```

---

### `help` — Show help

```bash
todo -h           # global help
todo <command> -h # per-command help

todo add -h
todo list -h
todo done -h
todo undo -h
todo delete -h
todo clear -h
todo stats -h
```

---

## Priority Colors

| Priority | Color | Badge |
| --- | --- | --- |
| `high` | Red | `[HIGH]` |
| `medium` | Yellow | `[ MED]` |
| `low` | Blue | `[ LOW]` |

---

## Full Example Workflow

```bash
# Add todos
todo add "Deploy hotfix"       --priority high   --due 2026-03-05
todo add "Code review PR #42"  --priority medium --tag review
todo add "Update dependencies" --priority low    --tag maintenance

# View pending (sorted by priority)
todo list

# Mark done
todo done 1
todo done 2

# Check progress
todo stats

# Reopen if needed
todo undo 2

# Delete a stale todo
todo delete 3

# Clean up all completed
todo clear

# View everything
todo list --all
```

---

## Developer Commands

```bash
deno task dev           # run with --watch (auto-restart on file change)
deno task test          # run all tests in src/
deno task build         # compile current platform → dist/todo
deno task build:all     # compile all platforms    → dist/
deno task install       # build + install to ~/.local/bin/
deno task uninstall     # remove from ~/.local/bin/
deno check main.ts      # type-check without running
```
