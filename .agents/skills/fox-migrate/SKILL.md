---
name: fox-migrate
description: Use when someone asks to set up, adopt, install, or migrate a repository to the FOX framework, or shares the FOX repo link and asks to use it on their project.
---

# fox-migrate

## When to use
Someone wants FOX added to a repo (new or existing), or wants an existing
FOX repo upgraded. Also when they paste the FOX GitHub link and say "set this
up for my repo".

## Steps
1. Follow `BOOTSTRAP.md` (in the FOX repo) exactly — it is the playbook.
2. Get FOX into a temp dir: `git clone --depth 1 <FOX repo URL> /tmp/fox`.
3. Plan first: `node /tmp/fox/bin/fox bootstrap <target>`. Summarize the plan
   for the person in plain words; point out anything under "Skip".
4. Look for existing trackers (TODO.md, ROADMAP.md, BUILD-TRACKER.md, GAPS.md)
   and offer `--import-tasks` / `--import-gaps`.
5. Only after they say yes: `node /tmp/fox/bin/fox bootstrap <target> --apply [imports]`.
6. Report the JSON result: branch, committed, imported counts, hooks, doctor
   and test results. Offer to push the branch and open a PR.

## Never
- Apply without showing the plan and getting a yes.
- Work on the default branch, force-push, or bypass hooks (`--no-verify`).
- Commit or stash the person's uncommitted work for them.
