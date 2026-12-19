# Design

- `scripts/plan.mjs` reads `.beads/issues.jsonl` (1–1,000 tasks, acyclic deps, same checks as the notebook), orders milestones by MILESTONES.md mention order, then by first topological appearance.
- Output is deterministic: the "as of" date is the newest task `updated` value, never the clock, so `writeIfChanged` creates no churn and `--check` can fail CI when the plan is stale.
- PLAN.md: progress table per milestone, a Mermaid flowchart with one subgraph per milestone and status classes (falls back to a milestone-level graph above 120 tasks), ready/blocked/in-progress lists, recent completions, decisions, and Offidia instructions.
- index.html: inline CSS and JS only; data embedded as JSON with `<` escaped; text inserted with `textContent`.
- Labels pass through the existing `scrub()` redaction and a Mermaid-safe quote escape.
- Self-hosted runners: `runs-on: ${{ fromJSON(vars.FOX_RUNS_ON || '"ubuntu-latest"') }}`. Registering a runner and setting the variable are repository settings the owner changes.
