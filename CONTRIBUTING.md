# Contributing to FOX

The main rule: **do not hand-edit generated files** — `TRAILS.md`,
`REPO_MAP.md`, `HANDOFF.md`, `SPRINT_DIGEST.md`, `docs/data.json`,
`docs/fox-state.json`. `./bin/fox sync` and CI regenerate them, and your edits
will be overwritten.

## Adding a portable skill
See `SKILL_GUIDE.md`. Run `./bin/fox new-skill <name>` and fill in the generated
`SKILL.md`; it will be wired into every enabled AI binding automatically.

## Adding a new Scout (feature/proposal)
Run `./bin/fox scout new <slug>` — this scaffolds `scouts/<slug>/proposal.md`,
`design.md`, and `tasks.md`, and registers dependency-aware tasks in
`.beads/issues.jsonl`.

## Licensing rules
Only dependencies under `fox.config.yaml#licensing.allowed` may be introduced
(default: MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC). `AGPL-3.0`, `SSPL`,
and `BSL` are hard-banned and enforced by `fox-ci.yml` and `pre-push-guard.sh`.

## Code style
Every script is dependency-free Node.js (`>=18`, ESM `.mjs`) or POSIX `sh`.
No `npm install`, no `package.json` dependencies, no Docker.
