# Evidence registers

Two append-only logs, modeled on a real governance repo's `SOURCES.md`:

- `sources.jsonl` — every claim traces to a numbered source (`S-001`, …),
  tagged with a precedence tier: `live_read` > `dated_result` >
  `audit_runbook` > `design_conversation` > `generated_illustration`. When
  two sources disagree, the higher tier wins unless a human overrides it.
- `discrepancies.jsonl` — known conflicts between sources (`D-01`, …), each
  left `open` until explicitly reconciled with a recorded resolution.

Managed with `./bin/fox source add|list|precedence` and
`./bin/fox discrepancy add|resolve|list`. See `scripts/lib/evidence.mjs`.
