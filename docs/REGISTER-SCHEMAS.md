# FOX register schemas

Every FOX register is a JSONL file (one JSON object per line, append-friendly,
diff-friendly, no database). This is the authoritative schema for each one —
read this before hand-writing or validating a record, instead of reverse
engineering it from an example in the CLI help text.

## `.beads/issues.jsonl` — the task graph

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `bd-xxxxxx` — stable: a hash of the source + a seed, or assigned by `fox bead new`. Never reuse an id for a different task. |
| `title` | string | Required. |
| `description` | string | Free text. |
| `status` | string | One of: `planned`, `ready`, `open`, `in_progress`, `blocked`, `in_review`, `closed`, `hold`. |
| `deps` | string[] | Ids of beads that must close first. |
| `scout` | string \| null | Slug under `scouts/` this bead belongs to, if any. |
| `priority` | string | `low` \| `normal` \| `high`. |
| `assignee` | string \| null | Who/what claimed it (`fox claim <id>` sets this). |
| `phase`, `milestone`, `slice` | string \| null | Optional hierarchy fields for repos that track phased work. |
| `owner` | string \| null | Human owner, distinct from `assignee` (the agent/session that claimed it). |
| `acceptance_evidence_required` | boolean | If true, `fox close` refuses without `--evidence`. |
| `acceptance_evidence` | string \| null | Set on close when required (or supplied voluntarily). |
| `require_test_first` | boolean | If true, `fox close` refuses without `--test-evidence`. |
| `test_evidence` | string \| null | e.g. `"npm test -> 12 passed"`. |
| `scope` | string[] | Glob patterns (`scripts/**`); the pre-commit hook flags staged files outside every claimed bead's scope. |
| `created`, `updated` | ISO-8601 string | |

## `risk/gaps.jsonl` — the gap/risk register

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `G-xxxxxx` — stable: a hash of the source + the gap text, or `G-001`-style when created via `fox gap new`. |
| `gap` | string | What's missing or wrong. Required. |
| `consequence` | string | What happens if it stays unaddressed. |
| `severity` | string | `low` \| `medium` \| `high` \| `critical`. |
| `owner` | string \| null | |
| `closure_plan` | string | What would close it. |
| `related_beads` | string[] | Bead ids this gap blocks or relates to. |
| `status` | string | `open` \| `resolved`. |
| `resolved_note` | string \| null | Set when resolved. |
| `created`, `updated` | ISO-8601 string | |

## `evidence/sources.jsonl` — the source/precedence register

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `S-xxxxxx`. |
| `claim` | string | The fact or statement being sourced. |
| `source` | string | Where it came from. |
| `precedence` | string | One of (highest to lowest): `live_read`, `dated_result`, `audit_runbook`, `design_conversation`, `generated_illustration`. |
| `created` | ISO-8601 string | |

## `evidence/discrepancies.jsonl` — the discrepancy register

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `D-xxxxxx`. |
| `claim_a`, `claim_b` | string | The two conflicting statements. |
| `status` | string | `open` \| `resolved`. |
| `resolution` | string \| null | Which claim won and why, set on resolve. |
| `created`, `updated` | ISO-8601 string | |

## `authority/register.jsonl` — the cross-repo "who's canonical" register

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | `A-xxxxxx`. |
| `topic` | string | What this entry is the authority for. |
| `repo` | string | The canonical repo/path. |
| `note` | string \| null | |
| `created` | ISO-8601 string | |

## Compatibility

Every field not listed above is ignored by FOX's own readers (forward
compatible), but adding a field here means documenting it — don't let the
code and this file drift apart. Every register above is produced and
consumed by `scripts/lib/*.mjs` and `scripts/bootstrap.mjs`'s importers in
this repo; those are the reference implementation if this doc and the code
ever disagree, but a disagreement should be fixed in whichever one is wrong,
not resolved by reading the code.
