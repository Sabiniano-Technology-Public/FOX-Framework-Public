# Scout: workspace-bridge

## Why
A project should move between a repo and any AI chat without retyping.

## What
- `fox workspace [out.html] [--name X]`: builds the workspace page from tasks, milestones
  (`tracks/milestones.jsonl` for dates), decisions (`lore/`), risks, questions, current/desired state and
  skills. The default output is `fox-workspace.local.html`, which git ignores.
- `fox chat-import <patch|-> [--apply] [--force]`: previews a FOX_PATCH from any chat, then writes tasks,
  milestones, decisions (status proposed, source chat), risks, questions, skills, reports and state.
  It never closes a task with an evidence or test-first gate, and never replaces an existing skill without `--force`.
- Fix: `fox new-skill` and `fox skill install` joined the repo root twice and failed.
