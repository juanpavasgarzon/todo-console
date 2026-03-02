# todo — CLI Task Manager

A fast, minimal task manager that runs in your terminal.
Data is stored locally at `~/.deno-todos.db`. Nothing leaves your machine.

---

## Install

Paste this in your terminal and press Enter:

```bash
curl -fsSL https://raw.githubusercontent.com/juanpavasgarzon/todo-console/master/install.sh | bash
```

> Requires **macOS** or **Linux**. No other software needed.

The installer automatically detects your OS and chip (Apple Silicon, Intel, ARM) and downloads the correct binary from [GitHub Releases](https://github.com/juanpavasgarzon/todo-console/releases/latest).

### Add `todo` to your PATH

If the installer shows a warning about PATH, run one of these and open a new terminal:

```bash
# macOS (zsh — default since Catalina)
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.zshrc && source ~/.zshrc

# Linux / bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc && source ~/.bashrc
```

### Verify installation

```bash
todo -h
```

---

## Commands

### Add a task

```bash
todo add "Title of the task"
todo add "Fix login bug"        --priority high
todo add "Team meeting"         --priority high  --due 2026-03-15
todo add "Read documentation"   --priority low   --tag learning
todo add "Deploy to production" --priority high  --due 2026-03-20 --tag devops --tag work
```

| Option | Values | Default | Description |
| --- | --- | --- | --- |
| `--priority` | `high` `medium` `low` | `medium` | Priority level |
| `--due` | `YYYY-MM-DD` | — | Due date |
| `--tag` | any text | — | Tag label (can be repeated) |

---

### View tasks

```bash
todo list              # pending tasks, sorted by priority
todo list --done       # completed tasks only
todo list --all        # everything
```

Priority order: **high → medium → low**

Due date indicators shown in the list:

- `⚠ YYYY-MM-DD` — overdue
- `◉ today` — due today
- `◎ YYYY-MM-DD` — upcoming

---

### Complete a task

```bash
todo done <id>
```

The `id` is the number shown in the first column of `todo list`.

```bash
todo done 1
todo done 3
```

---

### Reopen a task

```bash
todo undo <id>
```

```bash
todo undo 2
```

---

### Delete a task

```bash
todo delete <id>
todo rm <id>       # same thing
```

```bash
todo delete 5
todo rm 2
```

---

### Delete all completed tasks

```bash
todo clear
```

Removes every task marked as done. This cannot be undone.

---

### Statistics

```bash
todo stats
```

Shows a progress bar and breakdown by priority:

```
Todo Statistics
───────────────
  Progress  ████████░░░░░░░░░░░░░░░░ 33% (2/6)

  high    2/3 done
  medium  0/2 done
  low     0/1 done
```

---

### Help

```bash
todo -h            # all commands
todo add -h        # help for a specific command
todo list -h
todo done -h
todo delete -h
```

---

## All commands at a glance

| Command | Aliases | Description |
| --- | --- | --- |
| `todo add <title>` | — | Add a task |
| `todo list` | `ls` | List pending tasks |
| `todo list --done` | — | List completed tasks |
| `todo list --all` | — | List all tasks |
| `todo done <id>` | `check` | Mark as done |
| `todo undo <id>` | — | Mark as pending again |
| `todo delete <id>` | `remove` `rm` `del` | Delete permanently |
| `todo clear` | — | Delete all completed tasks |
| `todo stats` | — | Show progress statistics |
| `todo -h` | `--help` | Show help |

---

## Example workflow

```bash
todo add "Deploy hotfix"       --priority high   --due 2026-03-05
todo add "Code review PR #42"  --priority medium --tag review
todo add "Update dependencies" --priority low    --tag maintenance

todo list          # see everything pending

todo done 1        # finished the hotfix
todo stats         # check progress

todo undo 1        # actually needs more work

todo delete 3      # remove a stale task
todo clear         # clean up completed tasks

todo list --all    # see full picture
```

---

## Uninstall

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/juanpavasgarzon/todo-console/master/install.sh) --uninstall
```

Your data file (`~/.deno-todos.db`) is **not** deleted. Remove it manually if needed:

```bash
rm ~/.deno-todos.db
```
