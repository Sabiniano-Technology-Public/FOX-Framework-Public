# Workflow

Six steps, each one editing files you can review:

```
propose → plan → claim → checkpoint → close → regenerate
```

None of the steps calls a service, so the same sequence works in a terminal, in
an agent session, or in a pull request review.

## 1. Propose

```sh
./bin/fox scout new add-note-search
```

Writes `scouts/add-note-search/proposal.md`, `design.md` and `tasks.md`.

The proposal states why the change is needed and what success looks like. The
design states the approach, the decisions with their rejected alternatives, and
the assumptions. An assumption that is not written down is invisible to the next
session, which may then assume something different.

`tasks.md` is the checklist that becomes tasks. Keep each item small enough to
close in one sitting.

## 2. Plan

```sh
./bin/fox bead-new --scope "src/**,test/**" \
    --require-test-first "Add keyword search to the notes store"

./bin/fox bead-new --dep bd-7f3a91 --priority high "Expose search in the CLI"
```

Appends to `.beads/issues.jsonl`. Flags attach gates at creation time:

| Flag | Effect |
|---|---|
| `--dep <id>[,<id>]` | The task is not ready until every listed id is closed |
| `--scope <glob,…>` | `scope check` lists staged files outside these paths |
| `--require-evidence` | `close` refuses without `--evidence` |
| `--require-test-first` | `close` refuses without `--test-evidence` |
| `--priority low\|normal\|high` | Ordering only; it does not affect readiness |

## 3. Claim

```sh
./bin/fox ready            # tasks with every dependency closed
./bin/fox claim bd-7f3a91  # take one
./bin/fox release bd-7f3a91  # put it back if you stop
```

Claiming sets the task to `in_progress`, records an assignee, and reinstalls the
Git hooks if they are missing or stale, so scope and secret checks are active
while the work is being done.

Claims are local to one checkout. They coordinate within it, not across
branches, worktrees or clones. A lock server would be infrastructure; the
backstop is Git.

## 4. Checkpoint

```sh
./bin/fox checkpoint add-note-search step-2 ok
./bin/fox checkpoint add-note-search step-3 failed
./bin/fox resume
```

Long tasks stop mid-way: context windows fill, sessions drop, a laptop closes. A
checkpoint records where the work stopped, so `resume` reports that point
instead of restarting from the proposal.

## 5. Close against evidence

```sh
./bin/fox close bd-7f3a91 --test-evidence "npm test -> 5 passed"
./bin/fox close bd-91b0ff --evidence "https://link-to-proof"
./bin/fox scope check        # usually wired to pre-commit
```

Closing is gated:

- a task created with `--require-evidence` or `--require-test-first` cannot
  close without the matching value;
- `scope check` compares staged files against the claimed task's `--scope`;
- `./bin/fox test` must pass before you commit;
- `--force` closes anyway, and the exception is recorded on the task.

### Test-first loop

A task created with `--require-test-first` has one accepted shape of work:

```sh
./bin/fox test <filter>          # 1. write the test; run it; watch it fail
# write the code
./bin/fox test                   # 2. run the suite; it passes
./bin/fox close bd-7f3a91 --test-evidence "node --test -> 14 passed"
```

CI runs `./bin/fox tdd` on every push. It fails when a task that required a test
result is closed without one, so the gate does not depend on the machine that
closed it. Both checks accept only a command and a result (`node --test -> 14
passed`); a bare `ok` or `done` is rejected. `./bin/fox size` also runs in CI: a
change over 25 files or 1,000 lines fails until it is split into another task.
When a push has no base commit (a new branch), the size check measures from the
merge-base with the default branch, so the first push is measured too.

A `--force` close is the exception. It is recorded on the task and `fox tdd`
reports it as a warning, not a failure, so one forced task cannot keep CI red.
To clear the warning, record the real result on the closed task:

```sh
./bin/fox close bd-7f3a91 --test-evidence "node --test -> 14 passed"
```

## 6. Regenerate the derived files

```sh
./bin/fox sync
./bin/fox handoff
./bin/fox session-log --agent claude-code "what I did" --todo "next step"
```

`sync` regenerates `TRAILS.md`, `REPO_MAP.md`, the sprint digest, `HANDOFF.md`
and the README status block from the registers, so they cannot disagree with
them. `handoff` writes `HANDOFF.md` on its own. The session log adds the
reasoning that generated files do not carry.

## Gates

| Gate | Turned on by | Rejects |
|---|---|---|
| Evidence | `bead-new --require-evidence` | `close` without `--evidence` |
| Test-first | `bead-new --require-test-first` | `close` without `--test-evidence` |
| Test-first in CI | `./bin/fox tdd` | a closed test-first task with no result (a `--force` close is a warning) |
| Small change | `./bin/fox size` | more than 25 files or 1,000 changed lines |
| Scope | `bead-new --scope …` | a staged file outside the scope |
| Secrets | git hooks (installed by `init`, `claim` or `customize`) | a staged or outgoing line shaped like a key |
| Decision review | `lore stale --days 90` | a decision not confirmed in that window (reported by `sweep`) |
| Budget | `sprints/` + `fox.config.yaml#agile` | spend past the degrade threshold |

A task can carry several gates at once, or none. Gates are attached per task;
nothing is enforced retroactively on work already in flight.

## When two agents edit the same task

Two agents on two branches claim the same task. Neither sees the other's
`.locks/` (that folder is local and gitignored), so both proceed. When the
branches merge, Git reports a conflict on `.beads/issues.jsonl`.

Resolve it deliberately:

1. Do not keep both sides — that produces a duplicated task id.
2. Decide which claim survives; the other agent's work becomes a new task or is
   merged into the winner.
3. `./bin/fox doctor` reports a duplicated id as a sign this happened.

This is the one place FOX prefers a merge conflict to a lock, and it is why a
claim is described as advisory rather than authoritative.

## When a hook rejects a commit

Read the message: it names a secret-shaped line, a file outside the claimed
scope, or a failing test. Fix the cause.

The overrides exist for genuine false positives (`FOX_ALLOW_SECRET=1`,
`FOX_ALLOW_OUT_OF_SCOPE=1`) and are visible in the pull request. Using them
routinely is the anti-pattern the rules file names `closing on say-so`.

## Sprints

A sprint file fixes the timebox, the goal, the committed tasks and the budgets:

```md
# Sprint 01 — prove the loop
**Dates:** 2026-12-08 → 2026-12-21
**Budget:** 2,000,000 tokens · $25.00 · degrade at 80%

| ID | Task | Status |
|---|---|---|
| bd-7f3a91 | Add keyword search to the notes store | in progress |
```

At the degrade threshold the rule is to stop starting new work and report the
overrun in the sprint file.

## Review one staged candidate

A team can require this check before accepting a change. It is a read-only
review step. It grants no permission to close, merge, publish or retry.
Use a trusted FOX checkout and an independent reviewer.

1. Claim one task with a narrow scope such as `src/notes.mjs,test/notes.mjs`.
   Stage only its regular file additions and edits. Keep the task register
   and runner configuration outside the candidate. Resolve dependencies.
2. Freeze the inputs, check version, expected output and its exact byte
   encoding before running the candidate. Compute the expected SHA-256
   independently. Record the pin returned by the first command separately.
3. Verify an external runner enforces fresh, unprivileged sandboxes, no
   network or credentials, read-only source and bounded temporary storage,
   CPU, memory and time. Supply the staged snapshot, never a mutable working
   tree. Require a deliberately wrong result to fail for the expected reason.
4. Run serially. Compare each result with the expected digest. Stop at the
   first difference, timeout or missing observation. Keep the failed attempt.
   Find the cause and start a new review after a correction. A vote or an
   extra retry cannot replace the failed run.
5. Compare a complete runner report with the original pin. Inspect the
   independent evidence before making a human decision. If a prior write
   has an unknown outcome, inspect the destination before any further write.

```sh
./bin/fox guard plan bd-7f3a91 "$EXPECTED_SHA256"
./bin/fox guard check bd-7f3a91 "$PIN" < report.json
```

The report has this exact shape. Replace placeholders with lowercase,
64-character SHA-256 values from the recorded plan and actual observations.

```json
{
  "pin": "<pin>",
  "expected": "<expected digest>",
  "isolation": {
    "network": false, "credentials": false, "readOnlySource": true,
    "disposable": true, "privileged": false, "bounded": true
  },
  "negativeControl": "rejected",
  "runs": [
    {"id":"a","sequence":1,"status":"passed","sha256":"<observed digest>"},
    {"id":"b","sequence":2,"status":"passed","sha256":"<observed digest>"},
    {"id":"c","sequence":3,"status":"passed","sha256":"<observed digest>"}
  ]
}
```

A plan binds the task record, HEAD, staged changes and expected digest.
Use ASCII paths with a literal first segment and at most four wildcard
characters per scope pattern. The claim must match the current FOX user.
Pipe one completed report of at most 16 KiB within five seconds.
Use distinct run IDs of 1–64 letters, digits, underscores or hyphens.

**HOLD** exits nonzero with a diagnostic. **REVIEW** means three distinct
reported results matched expectations. The CLI checks the submitted data.
It cannot create an OS sandbox, attest a runner, detect omitted attempts
or authenticate unique runs across reports. Keep that history independently.
[Notebook checklists](notebook.md) help a reviewer record the decision.
