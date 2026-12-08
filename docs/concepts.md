# Concepts

This page describes each file and command FOX uses, and how they relate. Every
identifier below is a path in the repository or a flag on `./bin/fox`.

## Why the state is stored as files

All state is Markdown, YAML, JSON or JSONL inside the repository. That has four
concrete effects:

- A change to the plan is a diff, with an author, a date and a review.
- Any person or tool can read the plan without running anything.
- Forking or archiving the repository carries the project state with it.
- There are no credentials to distribute and no service whose outage blocks work.

The cost is that concurrent edits collide in Git. FOX treats that merge conflict
as the coordination mechanism; see
[workflow](workflow.md#when-two-agents-edit-the-same-task).

## Files and commands

| Command or file | Standard term | What it is |
|---|---|---|
| `THE_DEN.md` | repository rules | Short numbered rules every agent follows |
| `tracks/<name>.md` | current-state spec | What the system does *today* |
| `scouts/<slug>/{proposal,design,tasks}.md` | change proposal | Why, how, and the work one change implies |
| `.beads/issues.jsonl` | task list | One task per line, with dependencies and gates |
| `lore/0001-<slug>.md` | decision record (ADR) | A numbered architecture decision |
| `sprints/sprint-NN.md` | timebox | Scope plus token and USD budgets |
| `evidence/sources.jsonl` | provenance register | A numbered, tiered source for a claim |
| `evidence/discrepancies.jsonl` | conflict register | Two sources disagreeing, open until resolved |
| `risk/gaps.jsonl` | risk register | A known risk or unproven assumption, with an owner |
| `authority/register.jsonl` | ownership register | Which repository is canonical for a subject |
| `sessions/<agent>/<date>.md` | work log | Dated, redacted narrative of a session |
| `TRAILS.md` | generated status | Counts derived from the registers |

`.beads/issues.jsonl` holds the identifiers the CLI uses: `.beads` is the
directory name, `bead` is the word for one task. New identifiers follow
[vocabulary](vocabulary.md); existing ones are kept so paths and commands keep
working.

## Repository rules: THE_DEN.md

`THE_DEN.md` holds licensing allow and deny lists, stack constraints, spec
discipline, task discipline, budget discipline, and the named anti-patterns an
agent is expected to avoid (`scope creep`, `silent assumptions`, `bloated
diffs`, `unverified "it works"`, `closing on say-so`).

It changes rarely. An edit to it is a decision worth a `lore/` record.

## Current-state specs and change proposals

Two folders, two different purposes:

- **`tracks/` describes the present.** One file per capability area. If the code
  matches the file, it is accurate. When work ships, the track is updated.
- **`scouts/` describes a proposed change.** One folder per change, holding
  `proposal.md` (why), `design.md` (how, plus assumptions and rejected
  alternatives) and `tasks.md` (the checklist that maps to tasks).

When a change ships, its outcome is folded into the track and the scout is
archived, so `scouts/` only contains work in flight.

## Tasks: the dependency list

One task is one line in `.beads/issues.jsonl`:

```json
{"id":"bd-2c8de4","title":"Expose search in the CLI","status":"open",
 "deps":["bd-7f3a91"],"scout":"add-note-search","priority":"normal",
 "assignee":null,"created":"2026-12-08T02:14:38.507Z","updated":"2026-12-08T02:14:38.507Z"}
```

`deps` is what makes the list useful: readiness is derived. A task is ready when
every id in `deps` is closed. `./bin/fox ready` runs that query; it is not a
label someone remembered to update.

`./bin/fox status <id> <state>` moves a task through `planned`, `ready`, `open`,
`in_progress`, `blocked`, `in_review`, `closed` and `hold`. Closing can be gated
by evidence, a test result or a scope; see [gates](workflow.md#gates).

## Decision records

A record is written when a decision reverses or supersedes an earlier one, or
when revisiting the choice would be expensive. Not for every implementation
detail.

Each record is numbered (`lore/0001-…md`), dated, and states context, decision,
consequences (including the bad ones) and the alternatives rejected. Because
records age, `./bin/fox lore stale --days 90` lists the ones nobody has confirmed
recently, and `lore review <id>` records that one still holds.

## Evidence, gaps and authority

Three registers for questions that a task status cannot answer.

**Sources.** For claims that could be wrong ("the cluster has three nodes",
"the backup runs nightly"). Each has an id and a precedence tier:

```
live_read  >  dated_result  >  audit_runbook  >  design_conversation  >  generated_illustration
```

A live read outranks last month's screenshot, and both outrank something an
agent recalled from a design discussion.

**Discrepancies.** When two sources disagree, the conflict is recorded with both
claims and both source ids. It stays open until someone reconciles it, and the
resolution is kept alongside it.

**Gaps.** A known exposure: a risk, an unproven assumption, or a missing
capability. It has a severity, an owner and a closure plan, and it is not a task:
a gap records information, a task records a commitment.

**Authority.** When several repositories could claim to own a subject, the
register records which one wins, so an agent defers instead of duplicating or
contradicting another repository.

## Session logs

`sessions/<agent>/<date>.md` records what was attempted, what was decided and
what is still open. It complements `HANDOFF.md`, which is generated and only
describes state.

Session logs are redacted on write, but the rule is simpler than the filter: a
credential belongs in a secret manager, not in Git.

## Scope

- **Not a project-management UI.** There is a terminal dashboard
  (`./bin/fox tui`) and an optional read-only Pages view; neither is required.
- **Not an agent.** It does not write application code. It makes the state an
  agent needs explicit and reviewable.
- **Not a stack choice.** Nothing assumes a language, a cloud or a CI provider.
  The one runtime requirement is Node, because the CLI is a Node script.
- **Not a lock server.** Claims are local to a checkout; Git is the backstop.
