# Installing and upgrading

There are three ways to start, depending on what you have.

| You have | Do this |
|---|---|
| An empty directory or a brand-new repository | `./bin/fox init` — three files and the Git hooks |
| A repository with history | `./bin/fox bootstrap .` — additive, one reviewable branch, reversible |
| A new project per team | The [org template](https://github.com/Sabiniano-Technology-Public/FOX-Org-Tamplate), which already has FOX installed |

## Requirements

- `git`
- Node.js 18 or newer (`node --version`)

Nothing is installed globally, no packages are fetched at runtime, and no
service is configured.

## New repository: fox init

```sh
git clone --depth 1 https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.git /tmp/fox
cp -r /tmp/fox/bin /tmp/fox/scripts /tmp/fox/router /tmp/fox/mcp .
./bin/fox init
```

`init` creates four things and nothing else:

| Path | What it is |
|---|---|
| `AGENTS.md` | the agent manual |
| `.beads/issues.jsonl` | the task list, empty |
| `HANDOFF.md` | the file `fox handoff` regenerates |
| `.git/hooks/pre-commit`, `pre-push` | secret and scope checks |

The remaining state folders are modules. A repository that needs decision
records or a risk register installs them explicitly:

```sh
./bin/fox init --full                 # all six modules
./bin/fox init --modules lore,risk    # two of them
./bin/fox enable evidence             # one, later, on an existing repository
./bin/fox enable --list               # what the modules are
```

`init` skips files that already exist and names them in its output. Use
`--mirrors` to also write the per-tool copies of `AGENTS.md`, and `--dry-run` to
see the list without writing.

There is no `fox.config.yaml` after `init`; the CLI uses its defaults until
`./bin/fox customize` writes one.

## Existing repository: fox bootstrap

```sh
node /tmp/fox/bin/fox bootstrap .            # plan only, writes nothing
node /tmp/fox/bin/fox bootstrap . --apply    # apply on branch fox/bootstrap
```

The plan lists every path with one of six verbs:

| Verb | Meaning |
|---|---|
| **Add** | A new FOX file |
| **Append a marked block** | You already have the file (README, AGENTS.md, .gitignore); FOX's text is added between `FOX:…:START/END` markers and your content is kept |
| **Merge** | Structured config such as `.claude/settings.json`; your entries are preserved |
| **Link** | An existing `openspec/changes/` is reused as `scouts/`, so you do not get two folders for the same thing |
| **Keep yours** | The file exists and FOX will not touch it |
| **Skip — needs your attention** | FOX will not decide this for you; the plan says why |

Apply commits once, installs the hooks, and runs `doctor` and `test` inside your
repository. If your own pre-commit hook rejects the commit, the result says so
and the changes stay staged on the branch; FOX does not bypass your hooks.

## The installer

`install.sh` and `install.ps1` wrap `bootstrap`. Before writing anything they
print the source URL, the ref, the resolved commit, the sha256 of `bin/fox` and
the full path list:

```sh
curl -fsSL -o install.sh https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.sh
sh install.sh
```

```powershell
irm https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.ps1 -OutFile install.ps1
.\install.ps1
```

To verify the fetch:

```sh
FOX_REF=v0.3.0 sh install.sh                  # pin a tag, branch or commit
FOX_BIN_SHA256=<sha256> sh install.sh         # abort unless bin/fox matches
```

`FOX_BIN_SHA256` is compared against the fetched `bin/fox`; a mismatch aborts
before anything runs. The installer script itself is fetched over HTTPS and
nothing verifies its contents, so download it and read it rather than piping
`curl` into a shell.

## Importing existing work

```sh
sh install.sh --yes --import-tasks TODO.md --import-gaps GAPS.md
```

| Flag | Reads | Produces |
|---|---|---|
| `--import-tasks <file.md>` | `- [ ]` / `- [x]` checklists and tracker tables with id-like cells | Tasks with status, owners and ids kept |
| `--import-gaps <file.md>` | A table of Gap / Consequence / Closure | Entries in `risk/gaps.jsonl` |

The source files are read, never modified. With an existing OpenSpec layout,
`openspec/changes/` is linked as `scouts/` rather than duplicated.

## Upgrading

Re-run bootstrap from a newer checkout. FOX-owned files are refreshed only where
you have not edited them; anything you changed is listed under Skip and left
alone. Nothing is deleted.

## Undo

```sh
node /tmp/fox/bin/fox bootstrap . --undo
```

Removes what FOX added, strips the marked blocks (restoring your files
byte-for-byte), uninstalls the hooks and restores any hook it chained. Imported
data and FOX files you edited are kept and listed.

## Multiple agents

```sh
./bin/fox mcp setup
```

Writes MCP configs into `mcp/configs/` for Claude Code, Cursor, Gemini CLI,
OpenCode/Roo, Codex and Continue.dev, all pointing at the same stdio server, so
every agent calls the same operations against the same state.

`AGENTS.md` is the source for the per-tool files; `./bin/fox sync` writes
`CLAUDE.md`, `GEMINI.md`, `QWEN.md`, `.windsurfrules`,
`.github/copilot-instructions.md` and `.junie/guidelines.md` from it.

## Optional status dashboard

`./bin/fox pages on` publishes a read-only GitHub Pages view of the repository's
registers. It is off by default and nothing in the workflow depends on it.

## A first week

| Day | What to do |
|---|---|
| 1 | Adopt on a branch, read `THE_DEN.md`, set licensing and budgets in `fox.config.yaml` |
| 2 | Write one `tracks/` file for the capability you understand best |
| 3 | Import an existing checklist; close finished items with evidence |
| 4 | Take one small change through `scout new` → `claim` → `close` |
| 5 | Run `./bin/fox sync`, read `TRAILS.md`, and adjust the rules that did not fit |

After that, `./bin/fox ready` and `TRAILS.md` answer what is planned, what is
blocked and what is proven, without anyone being asked.

## Limits

- It does not review code. It makes the state reviewable.
- It does not lock across machines. Claims are local; a merge conflict on the
  task list is the coordination.
- It does not host anything. Files in Git, one Node script, and your own CI.
- It does not choose your architecture. It records a decision and its rejected
  alternatives as a numbered file.

## Getting the framework

This repository contains the tour (`index.html`), the CLI (`bin/fox`), its test
suite and its own governance data. `README.md` is the quickstart; `BOOTSTRAP.md`
is the playbook an agent follows when you hand it the link.
