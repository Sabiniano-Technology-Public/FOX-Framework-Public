<div align="center">
  <img src="docs/assets/logo.svg" width="72" alt="FOX logo" />
  <h1>FOX — Focus Orchestration &amp; eXecution</h1>
  <p><em>A project tracker kept as files in your Git repository.</em></p>

  ![Requires](https://img.shields.io/badge/requires-git%20%2B%20node%2018%2B-informational)
  ![Files](https://img.shields.io/badge/state-markdown%20%C2%B7%20yaml%20%C2%B7%20jsonl-blue)
  ![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey)
  ![MCP](https://img.shields.io/badge/MCP-server%20included-38bdf8)
</div>

<!-- FOX:STATUS:START -->
**Open change proposals:** 1 · **Ready tasks:** 3/13 · **Open gaps:** 0 · **Open discrepancies:** 0 · _Updated 2026-12-16T06:52:58.898Z_
<!-- FOX:STATUS:END -->

## What this is

FOX is a single Node.js command-line tool — `./bin/fox` — that reads and writes
project state stored as Markdown, YAML, JSON and JSONL inside a Git repository:

- change proposals in `scouts/`
- a dependency-aware task list in `.beads/issues.jsonl`
- numbered decision records in `lore/`
- source provenance and known risks in `evidence/` and `risk/`
- one agent manual, `AGENTS.md`, mirrored to the per-tool files

It also installs the standard Git hooks that reject secret-shaped lines and
files outside a claimed task's scope. Nothing runs as a service: no database, no
daemon, no container, and no packages fetched at runtime. The two requirements
are **Git** and **Node.js 18 or newer** — the CLI uses only the Node standard
library, so there is no `npm install`.

The file formats are plain enough to read with `cat`, which means the repository
stays usable if the CLI is not available. The formats are specified in
[`docs/REGISTER-SCHEMAS.md`](docs/REGISTER-SCHEMAS.md).

The design borrows from [OpenSpec](https://github.com/Fission-AI/OpenSpec),
[GitHub Spec Kit](https://github.com/github/spec-kit),
[Beads](https://github.com/gastownhall/beads) and
[MADR](https://adr.github.io/madr/); see `ATTRIBUTION.md`.

## Plan visually with Offidia

[Download the example](fox-project.html) using **Download raw file**.
In [Offidia](https://cr545l.github.io/offidia/#p/p-start), choose
**Import → From offidia…**. Open a task, follow its dependencies, schedule
a deadline and link the decision to an acceptance check.

```sh
./bin/fox notebook export ../planning.html
./bin/fox notebook review ../saved-copy.html
```

[Choose which details and docs to include](docs/notebook.md). The CLI
previews status and priority changes locally. Git keeps the approved state.
Use [guard plan and guard check](docs/workflow.md#review-one-staged-candidate)
to compare three sandbox results with an independent expectation before review.


**Open the plan from your README:** `./bin/fox plan` writes [`docs/plan/PLAN.md`](docs/plan/PLAN.md),
a roadmap, dependency graph and decision log that GitHub renders even in private repositories, plus
an interactive page and an Offidia download.
Run CI on your own hardware: [self-hosted runners](docs/self-hosted-runner.md).

## Install

### New repository: `fox init`

`fox init` writes the minimum a repository needs to start:

| Path | What it is |
|---|---|
| `AGENTS.md` | the agent manual |
| `.beads/issues.jsonl` | the task list, empty |
| `HANDOFF.md` | the file `fox handoff` regenerates each session |
| `.git/hooks/pre-commit`, `pre-push` | secret and scope checks |

Everything else is an opt-in module: `tracks/`, `lore/`, `sprints/`,
`evidence/`, `risk/` and `authority/`. Add them with `--full`, `--modules
lore,risk` or `./bin/fox enable <module>` later. `--mirrors` also writes the
per-tool copies of `AGENTS.md` (`CLAUDE.md`, `GEMINI.md`, `QWEN.md`,
`.windsurfrules`, `.junie/guidelines.md`, `.github/copilot-instructions.md`).

```sh
git clone --depth 1 https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.git /tmp/fox
cp -r /tmp/fox/bin /tmp/fox/scripts /tmp/fox/router /tmp/fox/mcp .
./bin/fox init --full
./bin/fox enable --list        # the six modules, with a one-line description each
```

### Existing repository: `fox bootstrap`

Bootstrap is additive: it appends marked blocks to files you already have,
skips files it does not own, applies one commit on `fox/bootstrap`, and records
what it wrote in `.fox/bootstrap-manifest.json` so `--undo` can remove it.

```sh
node /tmp/fox/bin/fox bootstrap .            # plan only — writes nothing
node /tmp/fox/bin/fox bootstrap . --apply    # apply on branch fox/bootstrap
```

The installer wraps the same commands. It prints the source URL, the ref it
checked out, the resolved commit, the sha256 of `bin/fox` and the complete list
of paths before it writes anything:

```sh
curl -fsSL -o install.sh https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.sh
sh install.sh
```

```powershell
irm https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.ps1 -OutFile install.ps1
.\install.ps1
```

Two environment variables make the fetch verifiable: `FOX_REF` pins a tag,
branch or commit, and `FOX_BIN_SHA256` aborts the install if the fetched
`bin/fox` does not match. The script itself is fetched over HTTPS and nothing
verifies it, so download and read it rather than piping it into a shell.

## Working on a repository that uses FOX

```sh
./bin/fox doctor                 # environment and repository health
./bin/fox ready                  # tasks with every dependency closed
./bin/fox scout new add-search   # a change proposal: proposal, design, tasks
./bin/fox bead-new --scope "src/**,test/**" --require-test-first "Add search"
./bin/fox claim bd-5ead51        # record who is working on it
./bin/fox checkpoint add-search step-2 ok
./bin/fox close bd-5ead51 --test-evidence "npm test -> 5 passed"
./bin/fox sync                   # regenerate TRAILS.md, REPO_MAP.md, HANDOFF.md
```

## Core files

| File or folder | Standard term | What it holds |
|---|---|---|
| `THE_DEN.md` | repository rules | Short numbered rules every agent follows |
| `AGENTS.md` | agent manual | The instructions the tools read; mirrors are generated |
| `tracks/<name>.md` | current-state spec | What the system does today, one file per area |
| `scouts/<slug>/` | change proposal | `proposal.md`, `design.md`, `tasks.md` for one change |
| `.beads/issues.jsonl` | task list | One JSON object per task, with `deps`, `scope`, gates |
| `lore/0001-<slug>.md` | decision record (ADR) | Context, decision, consequences, alternatives rejected |
| `sprints/sprint-NN.md` | timebox | Dates, committed tasks, token and USD budgets |
| `evidence/sources.jsonl` | provenance register | Claims with a source and a precedence tier |
| `evidence/discrepancies.jsonl` | conflict register | Two sources that disagree, open until resolved |
| `risk/gaps.jsonl` | risk register | Known risks with severity, owner and closure plan |
| `authority/register.jsonl` | ownership register | Which repository is canonical for a subject |
| `sessions/<agent>/<date>.md` | work log | Redacted narrative of a session |
| `TRAILS.md`, `REPO_MAP.md`, `COMMANDS.md`, `HANDOFF.md` | generated views | Derived by `sync` / `introspect`; do not edit |

Identifiers keep their existing names (`scout`, `bead`, `lore`, …) for
compatibility. [`docs/vocabulary.md`](docs/vocabulary.md) lists the rules a new
identifier has to follow.

## Gates

Gates are per task, attached when the task is created:

```sh
./bin/fox bead-new --require-evidence "Ship the pilot dashboard"
./bin/fox close bd-5ead51 --evidence "https://link-to-proof"

./bin/fox bead-new --require-test-first "Fix the race condition"
./bin/fox close bd-5ead51 --test-evidence "npm test -> 14 passed"

./bin/fox bead-new --scope "scripts/**,docs/*.md" "Refactor the YAML lib"
./bin/fox scope check        # or via the pre-commit hook
```

A task can carry all three, or none. `--force` closes a gated task anyway and
records the exception on it. `./bin/fox status <id> <state>` moves a task
through `planned`, `ready`, `open`, `in_progress`, `blocked`, `in_review`,
`closed` and `hold`.

## Evidence, risk and authority

```sh
./bin/fox source add --kind live_read "Cluster has 3 nodes"
./bin/fox source precedence S-001 S-002
./bin/fox discrepancy add "claim A" --vs "claim B" --sources S-001,S-002
./bin/fox discrepancy resolve D-01 "confirmed via live read"
./bin/fox gap add --severity high --owner alice "backup success unproven"
./bin/fox gap resolve G-001 "cron fixed, verified nightly run"
./bin/fox authority add --repo org/other-repo "billing roadmap"
./bin/fox authority check "billing roadmap"
```

Source precedence, strongest first: `live_read` > `dated_result` >
`audit_runbook` > `design_conversation` > `generated_illustration`.

## Tests and hooks

`./bin/fox test` runs `test/*.test.mjs` with Node's built-in test runner. Each
file runs in a throwaway sandbox repository, so the suite never touches this
repository's real `.beads/`, `evidence/` or `sessions/` data. Secret-shaped
fixtures are assembled at runtime, so the secret scan never has to be bypassed
to commit the suite.

```sh
./bin/fox test                 # whole suite
./bin/fox test scope           # files whose name contains "scope"
./bin/fox test --coverage
```

CI runs the suite on Ubuntu, macOS and Windows with Node 20 and 22, plus
`doctor`, `sweep`, `contract`, a CLI smoke test and an MCP smoke test. Two more
steps keep the loop honest: `fox tdd` fails a closed test-first task with no
test result, and `fox size` fails a change over 25 files or 1,000 lines.

Hooks are installed by `fox init`, by `fox claim` (if they are missing or stale)
and by `./bin/fox hooks install`. An existing hook of yours is backed up to
`<hook>.pre-fox-backup` and chained, never replaced silently.

| Hook | Rejects | One-off override |
|---|---|---|
| `pre-commit` | staged lines that look like API keys or private keys; files outside the claimed task's `--scope` | `FOX_ALLOW_SECRET=1`, `FOX_ALLOW_OUT_OF_SCOPE=1` |
| `pre-push` | outgoing commits that add secret-shaped lines; `burrows/*.private*` files while Pages is on | `FOX_ALLOW_PUSH=1` |

```sh
./bin/fox hooks                  # installed / stale / missing / foreign
./bin/fox hooks install --dry-run
./bin/fox hooks uninstall        # removes FOX hooks, restores any original
```

## Command reference

`./bin/fox` with no arguments prints the full list. The main groups:

```
Setup        init [--full|--modules X] [--mirrors] [--dry-run] | enable <module>
             customize | brand | doctor | introspect | mcp setup|test
Tasks        ready | list | bead-new [--dep id] [--priority low|normal|high]
             [--scope "glob,glob"] [--require-evidence] [--require-test-first] <title>
             claim <id> | release <id> | close <id> [--evidence|--test-evidence] | status <id> <state>
Specs        scout new|list|archive <slug> | lore "<title>" | lore review|stale
Scoping      scope check
Durability   checkpoint <scout> <step> | resume | replay
Registers    source | discrepancy | gap | authority | session-log | sessions
Status       sync | map | score | digest | handoff | tui
Quality      test | contract | eval | sweep | tdd | size | hooks
Adopt        bootstrap <repo> [--apply|--undo|--import-tasks|--import-gaps]
```

Full flags: [`docs/cli.md`](docs/cli.md).

## Multiple agents

`./bin/fox mcp setup` writes MCP configs into `mcp/configs/` for Claude Code,
Cursor, Gemini CLI, OpenCode/Roo, Codex and Continue.dev. They all point at the
same stdio server, `mcp/fox-mcp.mjs`. `./bin/fox sync` regenerates the per-tool
copies of `AGENTS.md`.

## Documentation

| Page | Contents |
|---|---|
| [`docs/concepts.md`](docs/concepts.md) | Each file and command, and how they relate |
| [`docs/workflow.md`](docs/workflow.md) | The six steps, the gates, and collision handling |
| [`docs/anatomy.md`](docs/anatomy.md) | Every folder with real file samples |
| [`docs/cli.md`](docs/cli.md) | Every command and flag |
| [`docs/adopt.md`](docs/adopt.md) | Installing, importing, upgrading, undo |
| [`docs/REGISTER-SCHEMAS.md`](docs/REGISTER-SCHEMAS.md) | JSONL field definitions |
| [`docs/vocabulary.md`](docs/vocabulary.md) | Naming rules for new identifiers |

The status board is live at
`https://sabiniano-technology-public.github.io/FOX-Framework-Public/docs/`.
`./bin/fox sync` writes `docs/fox-state.json`, and the Pages workflow runs it
before every deploy, so the board matches the repository. `./bin/fox pages
on|off` only controls whether `sync` writes that snapshot on your machine.
Nothing in the work loop depends on it.

## License and credit

MIT. Use FOX in any project, commercial or closed, and change it freely. The
licence asks for one thing: keep the copyright line and a link to this
repository in your credits. [`NOTICE`](NOTICE) holds the block to paste.

## Author

Created and maintained by **Shiy Sabiniano**.

- GitHub: [@xgrayfoxss21](https://github.com/xgrayfoxss21)
- X: [@ShiySabiniano](https://x.com/ShiySabiniano)
- LinkedIn: [shiy-sabiniano](https://www.linkedin.com/in/shiy-sabiniano)

## Status

Version 0.3.0. `MILESTONES.md` lists what is planned; `TRAILS.md` is generated
from the repository's own registers.

---

**Site:** https://sabiniano-technology-public.github.io/FOX-Framework-Public/
