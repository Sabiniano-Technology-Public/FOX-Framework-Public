<div align="center">
  <img src="docs/assets/logo.svg" width="72" alt="FOX logo" />
  <h1>FOX — Focus Orchestration & eXecution</h1>
  <p><em>Zero-install, zero-infrastructure, spec-driven project &amp; development tracker.</em></p>

  ![Zero-Install](https://img.shields.io/badge/zero--install-yes-brightgreen)
  ![Pure Git](https://img.shields.io/badge/100%25-pure--git-blue)
  ![MCP Ready](https://img.shields.io/badge/MCP-ready-38bdf8)
  ![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey)
  <!-- FOX:BADGE:START (managed by `fox sync` — edit outside this block) -->
  ![FOX readiness](https://img.shields.io/badge/FOX_readiness-100%2F100-brightgreen)
  <!-- FOX:BADGE:END -->
</div>

<!-- FOX:STATUS:START -->
**Readiness:** 100/100 · **Scouts:** 2 · **Ready tasks:** 1/1 · **Open gaps:** 0 · **Open discrepancies:** 0 · _Updated 2026-12-06T08:13:39.225Z_
<!-- FOX:STATUS:END -->

## What this is

FOX is a standardized, file-based tracker you keep in its own Git repo (or
inside any project repo) to coordinate specs, tasks, sprints, architectural
decisions, and multiple AI coding agents — without installing anything.
Every piece of state is plain Markdown, YAML, JSON, or JSONL, versioned in
Git. There is no database, no Docker container, and no server; `./bin/fox`
is a single Node.js (`>=18`) script using only the standard library.

It's a native-file-compatible blend of ideas from
[OpenSpec](https://github.com/Fission-AI/OpenSpec),
[GitHub Spec Kit](https://github.com/github/spec-kit),
[Beads](https://github.com/gastownhall/beads), and
[MADR](https://adr.github.io/madr/) — see `ATTRIBUTION.md`.

## Add FOX to your repo

**Easiest — ask your AI agent.** Paste this into Claude Code, Codex, Gemini
CLI, Cursor, Copilot, or any agent that can run a shell, from inside your repo:

> Set up this repo with the FOX framework: https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public — follow its BOOTSTRAP.md.

The agent shows you a plan first and changes nothing until you say yes.
[`BOOTSTRAP.md`](BOOTSTRAP.md) is the playbook it follows.

**Starting a brand-new repo — or one per team in an organisation?** Copy the
[FOX org template](https://github.com/Sabiniano-Technology-Public/FOX-Org-Tamplate)
(**Use this template**) instead of bootstrapping an empty repo: it is already
FOX-shaped — governance files plus a tiny working project — so all that is
left is `./bin/fox doctor`.

**Or run the installer yourself** (from inside your repo; needs git + Node 18+):

```sh
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.sh | sh
```
```powershell
# Windows PowerShell
irm https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.ps1 | iex
```

**Or step by step:**

```sh
git clone --depth 1 https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.git /tmp/fox
node /tmp/fox/bin/fox bootstrap .            # plan — writes nothing
node /tmp/fox/bin/fox bootstrap . --apply    # apply on branch fox/bootstrap
```

What you can count on:

- **Additive only.** Nothing of yours is removed or overwritten. Files you
  already have (README, AGENTS.md, .gitignore) get a clearly marked FOX
  block appended; `.claude/settings.json` is merged; your LICENSE is never
  touched.
- **On its own branch.** One commit on `fox/bootstrap` — review it and open a
  PR like any other change. Your own git hooks still run.
- **Keeps your history.** `--import-tasks TODO.md` turns checklists and
  tracker tables into FOX tasks (status, owners, IDs kept); `--import-gaps
  GAPS.md` fills the risk register. Already on OpenSpec? Your
  `openspec/changes` becomes FOX's `scouts/` — no duplicate folders.
- **Upgradable.** Re-run bootstrap later to upgrade; FOX files you edited
  are left alone and listed.
- **Reversible.** `fox bootstrap . --undo` restores your files exactly.

## 3-minute quickstart (working on FOX itself)

```sh
git clone <this-repo>
cd FOX-Framework-Public
./bin/fox doctor        # verify your environment (no installs needed)
./bin/fox scout new my-first-change
./bin/fox bead-new "Describe the first task"
./bin/fox ready          # see unblocked work
./bin/fox sync           # regenerate TRAILS.md, REPO_MAP.md, this README strip
./bin/fox tui             # terminal dashboard
```

## Core concepts

| FOX term | What it is | Mirrors |
|---|---|---|
| **THE_DEN.md** | Global, rarely-changed rules every agent must follow | Spec Kit's `constitution.md` |
| **tracks/** | Living specs — current state of the system | OpenSpec's `specs/` |
| **scouts/** | Active feature proposals / deltas | OpenSpec's `changes/` |
| **.beads/issues.jsonl** | Dependency-aware task graph | Beads |
| **lore/** | Numbered architectural decision records | MADR |
| **sprints/** | Agile sprint files with token/USD budgets | — |
| **ledger/** | FinOps usage + distillation logs | — |
| **evidence/sources.jsonl** | Numbered source-provenance register with precedence tiers | — |
| **evidence/discrepancies.jsonl** | Known conflicts between sources, open until reconciled | — |
| **risk/gaps.jsonl** | Risk/gap register (gap, consequence, severity, owner, closure plan) | — |
| **authority/register.jsonl** | Cross-repo "who's canonical for this subject" pointers | — |
| **sessions/\<agent\>/\<date\>.md** | Dated, secret-redacted narrative session logs per agent | — |

Names come from one of three registers — fox & field for the state layer, forge &
archive for things you build, signals & tradecraft for operations — and never mix
within a layer. [`docs/vocabulary.md`](docs/vocabulary.md) has the word tables, the
four tests a name must pass, and the coined words to avoid.

## Evidence, risk & authority (governance extensions)

These extend the core task graph for work where "done" isn't enough — where
you also need to know *why a claim is trustworthy*, *what's still an
unresolved risk*, and *which repo gets the final word* on a given subject.
They were added after an honest gap analysis against a real, security-
sensitive governance repo showed FOX's original model (open/in_progress/
closed beads, one generated `HANDOFF.md`) had no equivalent for any of this.

```
./bin/fox source add --kind live_read "Cluster has 3 nodes"   # record a trusted claim
./bin/fox source list                                         # see every recorded source
./bin/fox discrepancy add "claim A" --vs "claim B" --sources S-001,S-002
./bin/fox discrepancy resolve D-01 "confirmed via live read"
./bin/fox gap add --severity high --owner alice "backup success unproven"
./bin/fox gap resolve G-001 "cron fixed, verified nightly run"
./bin/fox bead-new --phase PL-M01 --milestone "Pilot" --slice PL-S012 \
  --owner alice --require-evidence "Ship pilot dashboard"
./bin/fox close bd-xxxxxx --evidence "https://link-to-proof"  # gated close
./bin/fox status bd-xxxxxx blocked                             # planned/ready/open/
                                                                # in_progress/blocked/
                                                                # in_review/closed/hold
./bin/fox session-log --agent claude "what I did" --todo "next;step"
./bin/fox authority add --repo org/other-repo "billing roadmap"
./bin/fox authority check "billing roadmap"                    # defer if already claimed
```

Source precedence (highest trust first): `live_read` > `dated_result` >
`audit_runbook` > `design_conversation` > `generated_illustration`. All of
this is additive — plain `./bin/fox bead-new <title>` and `./bin/fox close
<id>` with no flags behave exactly as before.

## Discipline gates: TDD, scoping, decision staleness, real commands

A second round of additions, informed by surveying other spec-driven and
agent-harness frameworks (Superpowers, Squelette, haft, Aegis,
agent-harness-kit — see `ATTRIBUTION.md` for what was conceptually borrowed
and what wasn't). Same rule as above: purely additive, nothing existing
changes behavior unless you opt in with a new flag.

```
# Red-Green TDD gate — a bead can't close without a recorded test result
./bin/fox bead-new --require-test-first "Fix the race condition"
./bin/fox close bd-xxxxxx --test-evidence "npm test -> 14 passed"

# Per-task file-path scoping — warns/blocks a commit that strays outside it
./bin/fox bead-new --scope "scripts/**,docs/*.md" "Refactor the YAML lib"
./bin/fox scope check                 # run manually, or via the pre-commit hook:
ln -sf ../../scripts/hooks/enforce-task-scope.sh .git/hooks/pre-commit

# Decision (lore/MADR) staleness — flags architectural decisions nobody's
# reviewed in a while, surfaced by ./bin/fox sweep
./bin/fox lore stale --days 90
./bin/fox lore review 0001-some-decision "still accurate, confirmed"

# Repo-introspecting commands — writes COMMANDS.md from your actual
# package.json/Makefile/pyproject.toml instead of static placeholders
./bin/fox introspect
```

Both gates stack with everything above — a bead can require evidence, a
test result, and a scope all at once, or none of them.

## Tests, hooks & commands (quality guardrails)

**Test suite — zero dependencies.** `./bin/fox test` runs `test/*.test.mjs`
with Node's built-in test runner (`node --test`), so there's still nothing to
install. Every test file runs in its own process inside a throwaway sandbox
repo (`test/helpers/sandbox.mjs`), so tests never touch this repo's real
`.beads/`, `evidence/`, or `sessions/` data. Secret-shaped test fixtures are
assembled at runtime (`test/helpers/fake-secrets.mjs`) so FOX's own secret
scan never has to be bypassed to commit the suite.

```
./bin/fox test                 # whole suite
./bin/fox test scope           # only files whose name contains "scope"
./bin/fox test --coverage      # with line/branch coverage
./bin/fox test --watch         # re-run on change
```

CI (`.github/workflows/fox-ci.yml`) runs the suite with coverage on a matrix
of Ubuntu / macOS / Windows × Node 20 / 22.

**Git hooks — installed for you, safely.** `./bin/fox customize` installs
them automatically; `./bin/fox claim` re-installs them if they've gone
missing or stale, so enforcement is live whenever you pick up work.

| Hook | What it blocks | One-off bypass |
|---|---|---|
| `pre-commit` | staged lines that look like API keys / private keys; files outside your claimed bead's `--scope` | `FOX_ALLOW_SECRET=1`, `FOX_ALLOW_OUT_OF_SCOPE=1` |
| `pre-push` | *outgoing commits* that add secret-shaped lines; private burrow files when Pages is on | `FOX_ALLOW_PUSH=1` |

The installer never clobbers a hook you already had: it backs it up to
`<hook>.pre-fox-backup` and chains it so it still runs first. It symlinks
where possible and falls back to a generated wrapper where it can't
(Windows without developer mode), tracks what it owns in
`.git/hooks/.fox-managed.json`, and reports drift.

```
./bin/fox hooks                # status: installed / stale / missing / foreign
./bin/fox hooks install        # install or refresh (add --dry-run to preview)
./bin/fox hooks uninstall      # remove FOX hooks, restore any original
FOX_SKIP_HOOKS=1 ./bin/fox customize   # opt out of auto-install
```

**COMMANDS.md — never empty.** `./bin/fox introspect` (also run by
`customize`) reads `package.json`, `Makefile`, `pyproject.toml`,
`Cargo.toml`, and `go.mod` for the project's real build/test/lint commands,
and in any FOX-governed repo always adds FOX's own governance commands
underneath, without ever overwriting a project command.

## CLI reference

Run `./bin/fox` with no arguments for the full command list. Highlights:

```
./bin/fox scout new <slug>       # propose a change
./bin/fox ready                  # list unblocked tasks
./bin/fox claim <id>             # claim a task
./bin/fox close <id>             # close a task
./bin/fox lore "<title>"         # record an architectural decision
./bin/fox handoff                # write a 1-file cross-session summary
./bin/fox sync                   # regenerate all derived docs
./bin/fox score                  # 0-100 AI-readiness score
./bin/fox tui                    # terminal dashboard
./bin/fox mcp setup              # generate MCP client configs for your AI tools
./bin/fox pages on|off           # toggle the GitHub Pages dashboard
./bin/fox source add|list        # evidence/provenance register
./bin/fox discrepancy add|list   # conflicting-claims register
./bin/fox gap add|list           # risk/gap register
./bin/fox session-log            # dated, redacted per-agent narrative log
./bin/fox authority add|check    # cross-repo "who's canonical" pointers
./bin/fox scope check            # verify staged files stay in your bead's scope
./bin/fox lore stale|review      # flag/confirm aging architectural decisions
./bin/fox introspect             # regenerate COMMANDS.md from real repo commands
./bin/fox test [--coverage]      # zero-dependency test suite (node --test)
./bin/fox hooks [install]        # git hook status / safe auto-install
```

## Multi-AI setup

`./bin/fox mcp setup` writes ready-to-copy MCP configs to `mcp/configs/` for
Claude Code, Cursor, Gemini CLI, OpenCode/Roo, Codex, and Continue.dev — all
pointing at the same zero-dependency `mcp/fox-mcp.mjs` stdio server. Every
agent reads the same `AGENTS.md` (mirrored to `CLAUDE.md`, `GEMINI.md`, etc.).

## Public template vs. private fork

This repo currently has `pages.enabled: false` in `fox.config.yaml` (it's
private). To publish a public template version: set `pages.enabled: true`,
run `./bin/fox brand` and `./bin/fox github-init`, and mark the GitHub repo
as a template in Settings. To keep a fork private, leave `pages.enabled:
false` (the default) — `pre-push-guard.sh` also blocks pushing anything
under `burrows/*private*` while Pages is on.

## Author

Created and maintained by **Shiy Sabiniano**.

- GitHub: [@xgrayfoxss21](https://github.com/xgrayfoxss21)
- X: [@ShiySabiniano](https://x.com/ShiySabiniano)
- LinkedIn: [shiy-sabiniano](https://www.linkedin.com/in/shiy-sabiniano)

## Status

This is Shiy Sabiniano's personal standardization framework, currently in
active early build. See `MILESTONES.md` and `TRAILS.md` for current state.

---

**Live tour:** https://sabiniano-technology-public.github.io/FOX-Framework-Public/  
**All my links:** https://links.sabiniano.tech/
