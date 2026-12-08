# THE DEN — Global Laws & Guardrails

_This file holds the rules every repository FOX governs follows. Every AI coding
agent reads it before planning or writing code. Edits require
`FOX_ALLOW_DEN_EDIT=1` (see `scripts/hooks/guard-den-rules.sh`)._

## 1. Licensing
Only introduce dependencies under: **MIT, Apache-2.0, BSD-2-Clause,
BSD-3-Clause, ISC**. Never: **AGPL-3.0, SSPL, BSL**. See `fox.config.yaml#licensing`.

## 2. Architecture & Stack
- Zero-install by default: no `npm install`/`pip`/`cargo` inside this
  framework's own `bin/`, `scripts/`, `router/`, `mcp/` code — built-in
  Node.js (`>=18`) and POSIX `sh` only.
- No Docker, no servers, no databases for the framework itself. State lives
  in Git as plain Markdown/YAML/JSON/JSONL.
- Linux/macOS/Windows compatible; symlinks fall back to synced copies.

## 3. Spec Discipline
- No production code changes without an open **scout** (`scouts/<slug>/`)
  describing the why/what, unless the change is a one-line fix.
- Specs live in `tracks/` (mirrors `openspec/specs/`); active proposals live
  in `scouts/` (mirrors `openspec/changes/`); completed scouts are archived
  into `scouts/archive/` — which, when `scouts/` is linked to an existing
  `openspec/changes/`, lands exactly at `openspec/changes/archive/`, matching
  OpenSpec's own convention instead of creating a second, unrelated archive.
- Architectural decisions that reverse or supersede a prior choice get a
  numbered MADR record in `lore/` — never just a Slack-style comment.

## 4. Task Discipline
- All work is tracked as a dependency-aware task in `.beads/issues.jsonl`.
  Claim a task (`./bin/fox claim <id>`) before starting; release
  (`./bin/fox release <id>`) if you stop.
- A task cannot be marked ready until its `deps` are closed.
- **Locks are advisory and local only.** `.locks/` is gitignored — it
  coordinates claims within one checkout, not across branches, worktrees, or
  clones. The real backstop for two agents claiming the same bead on
  different branches is git's own merge conflict on `.beads/issues.jsonl`
  when those branches merge — do not resolve such a conflict by keeping both
  sides; `./bin/fox doctor` flags a bead id that appears more than once as a
  sign that happened anyway.

## 5. Budget Discipline
- Default sprint budget: see `fox.config.yaml#agile`. At 80% spend, the
  router (`router/fox-router.mjs`) degrades from `frontier` to
  `balanced`/`local_free` tiers automatically.

## 6. Non-Affiliation
FOX is independent and not affiliated with Anthropic, OpenAI, Google, or
Microsoft/GitHub. See `ATTRIBUTION.md`.

## 7. Evidence, Risk & Authority Discipline
- A factual claim that could be wrong (system state, a config value, "it
  works") should trace to a numbered source in `evidence/sources.jsonl`
  (`./bin/fox source add`), tagged by precedence tier (`live_read` beats
  `dated_result` beats `audit_runbook` beats `design_conversation` beats
  `generated_illustration`). When two sources disagree, record it in
  `evidence/discrepancies.jsonl` (`./bin/fox discrepancy add`) instead of
  silently picking one — it stays `open` until reconciled.
- A known, unresolved exposure (a risk, a gap, an unproven assumption) goes
  in `risk/gaps.jsonl` (`./bin/fox gap add`) with a severity and an owner.
  This is separate from the task graph: a gap is a known risk, not a
  committed unit of work.
- A bead created with `--require-evidence` cannot be closed
  (`./bin/fox close <id>`) without a `--evidence <link-or-note>` argument,
  or an explicit, logged `--force`. Acceptance evidence gates closure the
  same way an open dependency gates readiness.
- Before claiming this repo is authoritative for a subject another repo
  might also claim, check `authority/register.jsonl`
  (`./bin/fox authority check "<subject>"`). If another repo is already
  declared canonical for it, defer to that repo rather than duplicating or
  contradicting it; record a new entry (`./bin/fox authority add`) when
  this repo *is* the canonical source for something.
- A session doing non-trivial work should leave a dated, redacted entry in
  `sessions/<agent>/<date>.md` (`./bin/fox session-log`) — a narrative of
  what happened and why, distinct from the auto-generated `HANDOFF.md`
  snapshot. Never write real secrets into a session log; `scripts/lib/redact.mjs`
  scrubs secret-shaped strings on write, but a secrets manager is where
  credentials belong, not a Git-tracked Markdown file.

## 8. Named Anti-Patterns

An agent working in a FOX-governed repo actively avoids these, not just
"tries to write good code":

- **Scope creep** — touching files or concerns outside the claimed bead's
  stated scope. If a bead was created with `--scope`, stay inside it
  (`./bin/fox scope check` verifies staged files against it); if a fix
  outside scope is genuinely needed, open a new bead rather than folding it
  in silently.
- **Silent assumptions** — filling a gap in the spec/scout with a guess
  instead of stating the assumption out loud (in the scout's `design.md`,
  a bead's `description`, or a session log) or asking. An assumption that
  isn't written down is invisible to the next session.
- **Bloated diffs** — a change that does more than its bead/scout describes.
  Prefer several small, reviewable beads over one large one; a diff that
  surprises its own description is a signal to split the work, not a sign
  of efficiency.
- **Unverified "it works."** A claim that something works, is configured
  correctly, or is deployed should trace to a source in
  `evidence/sources.jsonl` (ideally `live_read`) per §7 — not asserted from
  memory of having set it up.
- **Closing on say-so.** A bead created with `--require-evidence` or
  `--require-test-first` closes with real evidence or a real test result —
  never with `--force` used as a routine shortcut. `--force` is a logged,
  visible exception, not a normal path.
- **Reviving stale decisions without saying so.** If an architectural
  decision in `lore/` is being revisited, record a new numbered entry that
  references the old one (`./bin/fox lore review <id>` first, to confirm
  it's actually stale per `./bin/fox lore stale`) rather than contradicting it
  in code without a record.
