# AGENTS.md — Universal AI Operating Manual

This file follows the [agents.md](https://agents.md) convention and is mirrored
to `CLAUDE.md`, `GEMINI.md`, `QWEN.md`, `.windsurfrules`,
`.github/copilot-instructions.md`, and `.junie/guidelines.md` so every AI
coding agent reads the same instructions.

> **Asked to set up or migrate a repo to FOX?** Follow `BOOTSTRAP.md`.

## Read these first, in order
1. `THE_DEN.md` — non-negotiable global rules (symlinked to
   `.specify/memory/constitution.md`).
2. `TRAILS.md` — current multi-repo status (auto-generated; read-only).
3. `scouts/<slug>/proposal.md` + `design.md` + `tasks.md` — the specific
   feature you're working on, if one is open.
4. `REPO_MAP.md` — compact file index, so you don't have to read the whole
   tree to orient.

## How to work (THE_DEN.md §9)
State assumptions first, push back once, treat new code as the last resort, keep diffs surgical, name the
check before the change, and keep output short. The `fox-lean` skill has the checklist.

## Before writing code
- Confirm there's an open scout for this change (`./bin/fox scout new <slug>`
  if not — see THE_DEN.md §3 for the one-line-fix exception).
- Check `./bin/fox ready` for unblocked tasks and `./bin/fox claim <id>`
  before starting one.
- Check `./bin/fox budget` if you're about to do something token-expensive.
- Check `./bin/fox hooks` reports healthy (claiming a task auto-repairs it).
- See `COMMANDS.md` for FOX's best-effort command summary — if the repo has a
  `make help` (or equivalent) target, that's the real, complete index; run it.

## While working
- Work test-first when the bead was created with `--require-test-first`: write
  the test, run it, see it fail, then write the code. CI runs
  `./bin/fox tdd` and fails a closed test-first bead with no test result.
- Keep the change small. CI runs `./bin/fox size` and fails a change over 25
  files or 1,000 lines; split that work into another bead instead.
- Log progress with `./bin/fox checkpoint <scout-id> <step-id> ok|failed`
  so `./bin/fox resume` can recover from a crash or dropped session.
- If you make an architectural decision that reverses a prior one, record it:
  `./bin/fox lore "<title>"`.

## Before committing
- `./bin/fox test` must pass. If your bead was created with
  `--require-test-first`, close it with `--test-evidence "<command -> result>"`.
- Never bypass the pre-commit/pre-push guards (`FOX_ALLOW_*`) to get a
  commit through; fix the cause or ask a human.

## Before ending a session
- `./bin/fox handoff` — regenerates `HANDOFF.md` for whoever (human or AI)
  picks this up next.
- `./bin/fox sync` — regenerates `TRAILS.md`, `REPO_MAP.md`, the digest, and
  the README status strip.

## Tools available via MCP
If connected through `mcp/fox-mcp.mjs`, you have direct tool access
(`fox_ready_tasks`, `fox_claim_task`, `fox_get_den`, `fox_handoff`, etc.)
instead of shelling out to `./bin/fox`. Prefer the MCP tools when available.
