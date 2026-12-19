# Scout: chat-kit

## Why
FOX should work in any AI chat (Claude, ChatGPT, Gemini, Microsoft Copilot, local models) with no repo,
and the same project should move between chat and repo.

## What
- `chat/START.md`: a copyable start prompt that onboards, tracks and reports through chat, plus how to make it
  stick in Claude Projects, custom GPTs, Gemini Gems and Copilot agents.
- `chat/skills/`: fox-start, fox-checkin, fox-report, fox-skill-maker, fox-lean, fox-handoff-chat (SKILL.md format).
- Workspace page: modes named by action (Start a project, Check in, Write a report, Create a skill, Hand off),
  a Reports tab that builds a status report locally, a Skills tab that creates and exports SKILL.md files,
  `skills_upsert` and `reports_append` patch keys, plain labels by default, a link to the framework.

## Next
`fox workspace` (repo → page) and `fox chat-import` (patch → repo), then the README buttons.
