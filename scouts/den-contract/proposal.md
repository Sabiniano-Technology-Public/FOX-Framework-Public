# Scout: den-contract

## Why
Chat users got FOX's lean rules; coding agents didn't. The terminal had no onboarding or check-in, the chat
outputs were manual, branding stopped at the README, and decisions from chat left no evidence trail.

## What
- THE_DEN.md §9 Lean Execution Contract (assumptions first, one pushback, new code last, surgical diffs, name the
  check first, short output), pointed to from AGENTS.md and its mirrors, plus a repo `fox-lean` skill.
- `fox onboard`: interactive or by flags/`--answers`; writes `tracks/project.md`, current/desired state and
  milestones, and keeps unanswered questions open. Re-running uses earlier answers as defaults.
- `fox checkin`: finished/started/blocked tasks, decisions made and needed, a note; logged to
  `tracks/checkins.jsonl`. Uses the chat-import rules, so evidence-gated tasks are never closed.
- `fox sync` rebuilds the workspace page and chat pack into git-ignored `*.local` outputs
  (`chat.auto_build: false` turns it off).
- Rebranding: `whitelabel` settings (name, tagline, colours, powered-by) flow into the page state and chat pack.
  Only hex colours reach the page.
- Decisions from chat, check-ins and onboarding are recorded once per batch in `evidence/sources.jsonl`
  (design_conversation), and each lore entry names its source and evidence id.
- Tasks can carry an acceptance check (`check` in FOX_PATCH, `acceptance` in the bead).
