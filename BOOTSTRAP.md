# BOOTSTRAP.md — instructions for AI agents

**If a person gave you a link to this repository and asked you to set up, adopt,
install, or migrate to FOX, follow this file.** It works for any agent that
can run a shell (Claude Code, Codex, Gemini CLI, Cursor, Copilot agent,
OpenCode, Aider, …). Humans can follow it too.

FOX adds spec-driven planning, a dependency-aware task graph, decision
records, evidence/risk registers, and AI-agent guardrails to a repo. It is
**additive only**: it never removes or overwrites the person's files, every
change lands on a separate branch, and it can be undone.

---

## Ground rules for the agent

1. **Show the plan before changing anything.** Step 3 prints one. Summarize it
   for the person in plain words and get a yes before Step 4.
2. **Never work on their default branch.** FOX applies on `fox/bootstrap`.
3. **Never bypass git hooks or force-push.** If their own hooks reject the
   bootstrap commit, report what failed; don't use `--no-verify`.
4. **Don't import their data without asking.** If you see an existing tracker
   (`TODO.md`, `ROADMAP.md`, `BUILD-TRACKER.md`, `GAPS.md`, a checklist), offer
   to import it in Step 3 and explain what it does.
5. **Requirements:** `git` and Node.js 18+ (`node --version`). Nothing else is
   installed — no npm packages, no Docker.

---

## Step 1 — Identify the target repo

Usually the repo you're already in. If the person named another one, clone it
first. The target must be a git repo with no uncommitted changes:

```sh
git -C <target> status --porcelain     # must print nothing
```

If it isn't a git repo yet, ask before running `git init` there. If it has
uncommitted changes, ask the person to commit or stash them — don't do it
for them.

## Step 2 — Get FOX (temporary, outside the target)

```sh
git clone --depth 1 https://github.com/xgrayfoxss21/FOX-Framework---Focus-Orchestration-eXecution.git /tmp/fox
```

(Windows PowerShell: use `$env:TEMP\fox` instead of `/tmp/fox`.)

## Step 3 — Plan (writes nothing)

```sh
node /tmp/fox/bin/fox bootstrap <target>
```

The plan shows, per path: **Add**, **Append a marked FOX block** (their
content kept, FOX's text goes between `FOX:…:START/END` markers), **Merge**
(e.g. `.claude/settings.json` — their entries kept), **Link** (an existing
OpenSpec `openspec/changes` becomes FOX's `scouts/` — no duplicate folders),
**Keep yours**, or **Skip — needs your attention**.

If the target already has FOX, this is an **upgrade**: FOX-owned files are
refreshed only where the person hasn't edited them; edited ones are listed
under Skip and left alone.

Look for trackers worth importing and offer them:

| Flag | Imports | From |
|---|---|---|
| `--import-tasks <file.md>` | tasks (beads), with status/owner/IDs | `- [ ]` / `- [x]` checklists and tables with ID-like cells (`PL-S012`, `A-01`) |
| `--import-gaps <file.md>` | risk/gap register | a table: Gap \| Consequence \| Closure (struck-through rows = resolved) |

The original files are never modified by an import.

## Step 4 — Apply (after the person says yes)

```sh
node /tmp/fox/bin/fox bootstrap <target> --apply [--import-tasks X.md] [--import-gaps Y.md]
```

This creates branch `fox/bootstrap`, writes the changes, commits once, then —
inside the target — installs FOX's git hooks and runs `fox doctor` and
`fox test`. The JSON result reports all of it. If `committed` is `false`,
read `commitError` (usually the repo's own pre-commit hook) and report it.

## Step 5 — Hand back

1. Show the person: `git -C <target> log --stat -1 fox/bootstrap`
2. Push the branch and open a pull request if they want (never merge it
   yourself unless asked).
3. Tell them the three commands they'll use most, from inside the repo:
   `./bin/fox ready`, `./bin/fox claim <id>`, `./bin/fox close <id>`.
4. Mention: `AGENTS.md` now carries FOX's operating rules for every AI tool,
   `COMMANDS.md` lists their real build/test commands, and
   `./bin/fox bootstrap <target> --undo` (from a FOX checkout) reverses it.

## Undo

```sh
node /tmp/fox/bin/fox bootstrap <target> --undo
```

Removes everything FOX added, strips FOX's marked blocks (restoring their
files byte-for-byte), uninstalls FOX hooks and restores any hook it had
chained. Imported data and FOX files they edited are kept and listed.
Or simply delete the `fox/bootstrap` branch before merging.

## Troubleshooting

| Message | Do this |
|---|---|
| `has uncommitted changes` | Ask the person to commit/stash. |
| `is not a git repository` | Ask before `git init`. |
| `Branch fox/bootstrap already exists` | A previous run exists — ask whether to merge/delete it, or use `--branch fox/bootstrap-2`. |
| `This is a repo that *uses* FOX (vendored copy)` | You ran bootstrap from a FOX-using repo; run it from `/tmp/fox`. |
| `committed: false` with `commitError` | Their pre-commit hook objected (lint/format). Show it; fix or ask. Changes are staged on the branch. |
| `node: command not found` / Node < 18 | Ask the person to install Node.js 18+ (20+ recommended). |
