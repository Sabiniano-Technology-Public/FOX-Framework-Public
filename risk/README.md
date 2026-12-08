# Risk / gap register

`gaps.jsonl` — known unresolved exposures, modeled on a real ops repo's
`GAPS.md` (Gap / Consequence / Closure-and-owner). Deliberately separate
from the beads task graph: a gap is a *known risk*, not a committed unit of
work. A gap can reference the bead(s) that eventually close it via
`related_beads`, but the gap record itself persists as dated history.

Managed with `./bin/fox gap add|resolve|list`. See `scripts/lib/risk.mjs`.
