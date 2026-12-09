# Repository layout

What a FOX-governed repository contains, folder by folder, with the formats the
CLI actually writes. Nothing here is produced by a build step, so what you see
is what an agent sees.

```sh
./bin/fox init            # AGENTS.md, .beads/issues.jsonl, HANDOFF.md, git hooks
./bin/fox init --full     # plus every module below
./bin/fox enable lore     # or add one module later
```

```
your-repo/
├─ AGENTS.md                   the agent manual
│  ├─ CLAUDE.md · GEMINI.md · QWEN.md        generated copies
│  ├─ .windsurfrules · .junie/guidelines.md  generated copies
│  └─ .github/copilot-instructions.md        generated copy
├─ THE_DEN.md                  repository rules (module: none — created by customize/bootstrap)
├─ fox.config.yaml             licensing, budgets, branding, agents
├─ .beads/issues.jsonl         the task list
├─ HANDOFF.md                  generated session state
├─ tracks/<name>.md            current-state specs            ┐
├─ scouts/<slug>/              change proposals              │
├─ lore/0001-<slug>.md         decision records              │
├─ sprints/sprint-NN.md        timeboxes and budgets         ├ modules
├─ evidence/sources.jsonl      provenance                     │
├─ evidence/discrepancies.jsonl                                │
├─ risk/gaps.jsonl             known risks                    │
├─ authority/register.jsonl    canonical repositories         ┘
├─ sessions/<agent>/<date>.md  work logs
├─ TRAILS.md · REPO_MAP.md · COMMANDS.md   generated views
├─ scent/                      links to scouts/ and tracks/ (OpenSpec layout)
└─ bin/fox                     the CLI (one Node script, no dependencies)
```

`scouts/` appears the first time you run `./bin/fox scout new <slug>`; the
register files under `evidence/`, `risk/` and `authority/` appear the first time
you record something in them.

`scent/` holds two symlinks, `changes -> scouts/` and `specs -> tracks/`. It is a
view of this repository in the layout OpenSpec uses. No command reads it.

## THE_DEN.md

Short numbered sections of rules: licensing allow and deny lists, stack
constraints, spec discipline, task discipline, budget discipline,
evidence/risk/authority discipline, and named anti-patterns.

```md
## 4. Task discipline
- All work is a task in `.beads/issues.jsonl`. Claim before starting.
- Dependencies are real: a task is not ready until every id in `deps` is closed.
```

If a rule here needs to change, that change is a decision worth a `lore/` record.

## AGENTS.md and its generated copies

`AGENTS.md` follows the [agents.md](https://agents.md) convention. The per-tool
files are generated from it by `./bin/fox sync`, so two tools cannot be working
from different rules. The manual is ordered by moment in the session: read
first, before writing code, while working, before committing, before ending.

## fox.config.yaml

Machine-readable policy:

```yaml
licensing:
  allowed: [MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC]
  banned: [AGPL-3.0, SSPL, BSL]
agile:
  sprint_length_days: 14
  default_token_budget: 2000000
  default_usd_budget: 25
  degrade_threshold_pct: 80
  lore_review_days: 90
pages:
  enabled: false
agents:
  enabled: [claude-code, codex, gemini-cli, opencode, cursor]
```

A repository created with `fox init` has no config file; the CLI falls back to
these defaults until `./bin/fox customize` writes one.

## tracks/ — current state

One file per capability area. It states what exists, where it lives, and what is
explicitly out of scope.

```md
# Track — Notes CLI
**Status:** active   **Last reviewed:** 2026-12-08

| Capability | Where | State |
|---|---|---|
| Add a note | `addNote()` in src/notes.mjs | shipped |
| Search by keyword | — | proposed in scouts/add-note-search/ |

## Non-goals
- Multi-user access, sync, encryption.
```

## scouts/ — proposed changes

One folder per change, three files:

**`proposal.md`** — why, the success criteria, and what does *not* change.
**`design.md`** — the approach, a decisions table with rejected alternatives,
the assumptions, and the risks.
**`tasks.md`** — a checklist that maps one-to-one onto tasks, with ids filled in
after `bead-new`.

```md
# Proposal — add-note-search
## Why
The sample project can add and list notes but not find one.
## Success looks like
- `node src/cli.mjs search standup` prints matching notes, one per line.
- An empty term is rejected with a usage message, exit 1.
## Out of scope
Ranking, fuzzy matching, multi-term queries.
```

When the work ships, the outcome is folded into the relevant track and the scout
is archived.

## .beads/issues.jsonl — the task list

One JSON object per line, so every append is a one-line diff and every conflict
is localised.

```json
{"id":"bd-7f3a91","title":"Add keyword search to the notes store",
 "description":"Case-insensitive substring search; no new dependencies.",
 "status":"in_progress","deps":[],"scout":"add-note-search",
 "priority":"high","assignee":"claude-code",
 "created":"2026-12-08T02:14:02.104Z","updated":"2026-12-08T02:16:41.882Z"}
```

| Field | Meaning |
|---|---|
| `id` | Stable handle used by every command (`bd-…`) |
| `title` | One line, imperative |
| `description` | Enough context to start without re-reading the scout |
| `status` | `planned` · `ready` · `open` · `in_progress` · `blocked` · `in_review` · `closed` · `hold` |
| `deps` | Ids that must close first; readiness is derived from this |
| `scout` | The proposal this task came from, or `null` |
| `priority` | `low` · `normal` · `high` |
| `owner` / `assignee` | Human owner, and the session that claimed it |
| `acceptance_evidence_required` / `require_test_first` / `scope` | The gates on this task |
| `created` / `updated` | ISO timestamps, written by the CLI |

Every field is specified in [REGISTER-SCHEMAS](REGISTER-SCHEMAS.md).

## lore/ — decision records

Numbered MADR-shaped files: status, date, context, decision, consequences (good
and bad), alternatives rejected.

```md
# 0001 — Keep project state as plain files in Git
- **Status:** accepted
- **Date:** 2026-12-08
- **Supersedes:** —

## Consequences
+ Plan changes are reviewable diffs with an author and a date.
− Concurrent edits collide in Git; that conflict is the mechanism.
```

## sprints/ — timeboxes with budgets

Scope, budget and spend in one file, so the cost of a sprint is as visible as its
output.

```md
# Sprint 01 — prove the loop
**Dates:** 2026-12-08 → 2026-12-21
**Budget:** 2,000,000 tokens · $25.00 · degrade at 80%
**Spend to date:** 312,400 tokens · $4.10

| ID | Task | Status |
|---|---|---|
| bd-7f3a91 | Add keyword search to the notes store | in progress |
```

## evidence/ — provenance

```json
{"id":"S-001","claim":"`node --test` runs the full suite with no dependencies",
 "tier":"live_read","source":"npm test, locally, 2026-12-08","captured":"2026-12-08"}
{"id":"D-01","claim_a":"Search should be case-sensitive","claim_b":"Search should ignore case",
 "sources":["S-001","S-002"],"status":"resolved",
 "resolution":"Case-insensitive; a strict mode is a separate option.",
 "opened":"2026-12-08","resolved":"2026-12-08"}
```

Tiers, strongest first: `live_read` > `dated_result` > `audit_runbook` >
`design_conversation` > `generated_illustration`.

## risk/gaps.jsonl — known risks

```json
{"id":"G-001","gap":"Search folds case with toLowerCase(), which is not locale-aware",
 "consequence":"Turkish dotless i and similar cases could miss matches",
 "severity":"medium","owner":"@maintainer","status":"open",
 "opened":"2026-12-08",
 "closure_plan":"Use Intl.Collator if the demo grows into real use"}
```

A gap records information about risk. A task records a commitment to work.
Keeping them apart prevents "we know about it" from looking like "we scheduled
it".

## authority/register.jsonl — canonical repositories

```json
{"subject":"billing roadmap","canonical_repo":"org/billing-repo",
 "note":"other repos link here instead of restating the roadmap","updated":"2026-12-08"}
```

An agent checks this before claiming its repository is the source of truth for a
subject another repository might own.

## sessions/ — work logs

`sessions/<agent>/<date>.md`: what was asked, what was done, what was decided,
what is still open, and which assumptions were written down. It complements the
generated `HANDOFF.md`, which describes state but not reasoning.

## Generated files

| File | Regenerated by | Contains |
|---|---|---|
| `TRAILS.md` | `./bin/fox sync` | Open proposals, ready and closed task counts |
| `REPO_MAP.md` | `./bin/fox sync` | Index of code and script files, for orienting an agent |
| `HANDOFF.md` | `./bin/fox handoff` | One-file state summary for the next session |
| `COMMANDS.md` | `./bin/fox introspect` | The repository's real build and test commands |
| README status block | `./bin/fox sync` | Counts between `FOX:STATUS:START/END` markers |

Do not edit them by hand. If one is wrong, the register it is derived from is
wrong.

## What is never committed

- **Credentials.** Secret-shaped lines are rejected by the hooks; a secret
  manager is where they belong.
- **`.locks/`.** Local claim coordination, gitignored. It does not travel
  between clones. `fleet/workers/` is ignored for the same reason.
- **Private or customer data.** If it cannot be in a public diff, it does not go
  in a spec, a source note or a session log.
