# CLI reference

One entry point: `./bin/fox`. Run it with no arguments for the full command list
and the flags of the installed version. Every command is safe to run twice, and
most only touch the files described in [anatomy](anatomy.md).

## Setup

| Command | What it does |
|---|---|
| `./bin/fox init` | Create `AGENTS.md`, `.beads/issues.jsonl`, `HANDOFF.md` and the Git hooks |
| `./bin/fox init --full` | The same, plus every module (`tracks/`, `lore/`, `sprints/`, `evidence/`, `risk/`, `authority/`) |
| `./bin/fox init --modules lore,risk` | Create only the named modules |
| `./bin/fox init --mirrors` | Also write the per-tool copies of `AGENTS.md` |
| `./bin/fox init --dry-run` | Print what would be created without writing |
| `./bin/fox enable <module>` | Add one module later (`tracks`, `lore`, `sprints`, `evidence`, `risk`, `authority`) |
| `./bin/fox enable --list` | List the modules with a one-line description |
| `./bin/fox customize [--preset X]` | Guided setup: config, hooks, `COMMANDS.md`, budgets |
| `./bin/fox doctor` | Check Node, git, config, hooks, duplicate task ids |
| `./bin/fox introspect` | Rewrite `COMMANDS.md` from the repository's real build files |
| `./bin/fox brand` | Regenerate branding from `fox.config.yaml#whitelabel` |
| `./bin/fox mcp setup` | Write MCP client configs into `mcp/configs/` |
| `./bin/fox mcp test` | Check that the bundled MCP server is present |

`init` never overwrites an existing file: it reports it under `skipped`.

## Tasks

| Command | What it does |
|---|---|
| `./bin/fox ready` | Tasks whose dependencies are all closed |
| `./bin/fox list` | Every task in the graph |
| `./bin/fox bead-new "<title>"` | Append a task |
| `./bin/fox claim <id> [agent]` | Set `in_progress`, record an assignee, reinstall stale hooks |
| `./bin/fox release <id>` | Clear the claim |
| `./bin/fox close <id>` | Close it, subject to its gates |
| `./bin/fox status <id> <state>` | Move it to `planned`, `ready`, `open`, `in_progress`, `blocked`, `in_review`, `closed` or `hold` |

`bead-new` flags: `--dep <id>[,<id>]`, `--priority low|normal|high`,
`--scope "<glob,glob>"`, `--require-evidence`, `--require-test-first`,
`--phase`, `--milestone`, `--slice`, `--owner`.
`close` flags: `--evidence "<link or note>"`, `--test-evidence "<command -> result>"`,
`--force` (records the exception). A test result must name the command and its
result; `"ok"` or `"done"` alone is rejected.

## Planning and review

| Command | Result |
|---|---|
| `./bin/fox notebook export ../project.html [--details] [--doc MILESTONES.md]` | New [Offidia task board and notebook](notebook.md) |
| `./bin/fox notebook review ../saved.html` | Read-only preview of status and priority proposals |
| `./bin/fox guard plan <id> <expected-sha256>` | Pin one claimed task and staged changes |
| `./bin/fox guard check <id> <pin> < report.json` | Check a [runner report](workflow.md#review-one-staged-candidate) for human review |

## Proposals and decisions

| Command | What it does |
|---|---|
| `./bin/fox scout new <slug>` | Create `scouts/<slug>/` with proposal, design and tasks |
| `./bin/fox scout list` | Open proposals |
| `./bin/fox scout archive <slug>` | Move a shipped proposal out of the active folder |
| `./bin/fox lore "<title>"` | Start a numbered decision record in `lore/` |
| `./bin/fox lore review <id> "<note>"` | Confirm a decision still holds |
| `./bin/fox lore stale [--days N]` | Records nobody has confirmed in the window |

## Scope, locks and resumability

| Command | What it does |
|---|---|
| `./bin/fox scope check` | Compare staged files against claimed tasks' `--scope` |
| `./bin/fox lock <id> [agent]` / `unlock <id>` / `locks` | Local claim locks under `.locks/` |
| `./bin/fox checkpoint <scout> <step> [ok\|failed]` | Record a step result |
| `./bin/fox resume [scout]` | Last good step and history |
| `./bin/fox replay [scout]` | Replay the recorded timeline |
| `./bin/fox pack [scout]` | Write a packed context snapshot for the next session |

## Registers

| Command | What it does |
|---|---|
| `./bin/fox source add --kind <tier> "<claim>"` | Record a sourced claim |
| `./bin/fox source list` | Show every recorded source |
| `./bin/fox source precedence <idA> <idB>` | Which of two sources wins |
| `./bin/fox discrepancy add "<A>" --vs "<B>" --sources S-001,S-002` | Record a conflict |
| `./bin/fox discrepancy resolve <id> "<resolution>"` | Close it |
| `./bin/fox gap add --severity high --owner <who> "<gap>"` | Add a risk |
| `./bin/fox gap resolve <id> "<evidence>"` | Close it |
| `./bin/fox authority add --repo <owner/repo> "<subject>"` | Declare a canonical source |
| `./bin/fox authority check "<subject>"` | Defer if another repository owns it |
| `./bin/fox session-log --agent <name> "<summary>" [--todo "<a>;<b>"]` | Dated, redacted work log |
| `./bin/fox sessions [agent]` | List recorded sessions |

Field definitions for every register: [REGISTER-SCHEMAS](REGISTER-SCHEMAS.md).

## Status and quality

| Command | What it does |
|---|---|
| `./bin/fox sync` | Regenerate `TRAILS.md`, `REPO_MAP.md`, the digest, `HANDOFF.md`, mirrors and the README status block |
| `./bin/fox map` | Regenerate `REPO_MAP.md` only |
| `./bin/fox digest` | Regenerate `SPRINT_DIGEST.md` |
| `./bin/fox handoff` | Write `HANDOFF.md` |
| `./bin/fox score` | Local readiness diagnostic (0–100), not published as a badge |
| `./bin/fox tui` | Terminal dashboard |
| `./bin/fox test [filter] [--coverage] [--watch]` | Test suite via `node --test` |
| `./bin/fox hooks [install [--dry-run]\|uninstall\|status]` | Git hook state |
| `./bin/fox contract` | Validate declared contracts |
| `./bin/fox eval` | Run the golden-task checks in `evals/` |
| `./bin/fox tdd` | Fail when a test-first task closed without a test result; a `--force` close is a warning |
| `./bin/fox size [--base <ref>] [--max-files N] [--max-lines N]` | Fail when a change touches more files or lines than the limit; without a base it measures from the merge-base with the default branch |
| `./bin/fox sweep` | Repository lint: duplicate ids, stale decisions, banned licences |
| `./bin/fox budget` | Current sprint spend against its budget |
| `./bin/fox route "<description>"` | Choose a model tier for a task |

## Fleet and skills

| Command | What it does |
|---|---|
| `./bin/fox fleet up\|status\|pause\|approve\|down <scout-id>` | Supervise worker agents recorded under `fleet/` |
| `./bin/fox new-skill <name>` | Scaffold `.agents/skills/fox-<name>/SKILL.md` |
| `./bin/fox skill install <owner>/<repo>/<skill>` | Fetch a `SKILL.md` from another repository |

## Adoption and publishing

| Command | What it does |
|---|---|
| `./bin/fox bootstrap <target>` | Show the plan for adopting FOX in another repository; writes nothing |
| `./bin/fox bootstrap <target> --apply` | Apply it on branch `fox/bootstrap`, one commit |
| `./bin/fox bootstrap <target> --import-tasks TODO.md` | Convert a checklist into tasks |
| `./bin/fox bootstrap <target> --import-gaps GAPS.md` | Fill the risk register from a table |
| `./bin/fox bootstrap <target> --undo` | Remove what bootstrap added and restore your files |
| `./bin/fox bootstrap <target> --with-ci` | Also install the CI caller workflow |
| `./bin/fox pages on\|off\|status` | Toggle the read-only Pages dashboard |
| `./bin/fox github-init` | Create the repository, labels and issue templates |
| `./bin/fox forge-sync` | Mirror CI and metadata to Gitea/Forgejo |
| `./bin/fox upgrade` | Deprecated: re-run `bootstrap .` from a newer FOX checkout |

## Environment variables

Runtime:

| Variable | Effect |
|---|---|
| `FOX_ALLOW_SECRET=1` | One-off bypass of the secret scan (recorded exception) |
| `FOX_ALLOW_OUT_OF_SCOPE=1` | One-off bypass of the scope check |
| `FOX_ALLOW_PUSH=1` | One-off bypass of the pre-push guard |
| `FOX_ALLOW_DEN_EDIT=1` | Permit editing `THE_DEN.md` |
| `FOX_SKIP_HOOKS=1` | Skip automatic hook installation |

Installer (`install.sh` / `install.ps1`):

| Variable | Effect |
|---|---|
| `FOX_REF` | Tag, branch or commit to install (default `main`) |
| `FOX_BIN_SHA256` | Expected sha256 of `bin/fox`; a mismatch aborts |
| `FOX_REPO` | Install from a fork or mirror |
| `FOX_TARGET` | Repository to adopt FOX into (default: current directory) |

The bypass variables exist for genuine false positives, not as a routine path.

## Plan pages

```sh
./bin/fox plan           # write docs/plan/PLAN.md, index.html and offidia.html
./bin/fox plan --check   # exit 1 if the committed plan is stale (for CI)
```

`PLAN.md` renders on GitHub, including private repositories, with a roadmap table, a Mermaid
dependency graph, ready/in-progress/blocked lists and the decision log (`docs/DECISIONS.md` and
`lore/`). `index.html` is a self-contained page for GitHub Pages. `offidia.html` is the default
notebook export for Offidia. Task titles, owners and milestone names appear only with
`plan.details: true` in `fox.config.yaml`. `./bin/fox sync` regenerates the plan once
`docs/plan/PLAN.md` exists or `plan.enabled: true` is set.
