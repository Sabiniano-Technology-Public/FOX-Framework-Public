# Scout: report-team-skills

## Why
Reports, team roundtables, schedules and sharing should work the same in chat apps, the workspace page and
coding agents.

## What
- `fox report [status|update] [--since D] [--out f.md]` and `fox chat-pack [dir]` (CHAT_SYSTEM.md +
  KNOWLEDGE_SNAPSHOT.md for Claude Projects, custom GPTs, Gemini Gems and Copilot agents; default folder is git-ignored).
- Chat skills: fox-team (MetaGPT-style roundtable), fox-schedule, fox-collaborate; fox-report gains update reports.
- Repo skills for coding agents: fox-report, fox-team (personas as subagents, separate reviewer).
- Start prompt: follow-up prompts after every answer, roundtable, new idea, risk audit, schedule, share.
- Opt-in `FOX scheduled report` workflow (repo variable FOX_SCHEDULED_REPORT=on): read-only, uploads the
  report and workspace page as an artifact.
- README: website link (sabiniano.tech), star badge, team section, new skills.

## Ideas from the design conversations, and where they landed
| Idea | Where |
|---|---|
| Lean rules (ponytail, i-have-adhd, context-mode, karpathy/caveman) | fox-lean skill, start prompt, token saver |
| CHAT_SYSTEM.md / KNOWLEDGE_SNAPSHOT.md chat pack | `fox chat-pack` |
| Single-file workspace with embedded state, save in place | docs/workspace/fox-workspace.html (#14) |
| Roadmap/Gantt, Kanban, decisions, risks (Den traps), questions (Scent trails), current/desired state | page tabs; FOX labels toggle |
| Personas and modes, MetaGPT roundtable handoff | Chat modes, fox-team (chat and repo) |
| Follow-up questions before tasks, intake wizard, question cards | start prompt rules, New idea mode, Start a project |
| Copy prompt / launch in Claude, ChatGPT, Gemini, Copilot; FOX_PATCH paste-back | Chat tab, README buttons |
| chat-import of patches into the repo | `fox chat-import` (#16) |
| Token saver / delta mode, compress and start fresh | token saver, Hand off mode, fox-handoff-chat |
| Merge a peer's copy | Team → Merge a teammate's copy (#18) |
| Copilot-readable hidden index | plain summary section in the page |
| Teams Adaptive Card export | Reports → Copy as Teams card (#18) |
| Obfuscation (XOR/Base64) | replaced by sealed copies (AES-256-GCM); obfuscation is not security |
| SharePoint .aspx renaming | not done: modern SharePoint blocks custom scripts; open the page locally or share the file |
| Scheduled check-ins | Team rhythm (.ics + scheduled-task prompts), fox-schedule, opt-in workflow |
