---
name: fox-report
description: Use when the person asks for a status report, update, summary for their manager or client, weekly report, or "where are we".
---

# fox-report

## Steps
1. Ask who it's for only if it isn't clear (owner, team, client, executive). Default: the project owner.
2. Write the report from the tracked project only. Never invent progress, dates or numbers.
   - Headline: On track, At risk or Off track, and why, in one sentence.
   - Done since the last report.
   - In progress, with owners.
   - Blocked, and what would unblock it.
   - Next up.
   - Decisions needed, with who decides.
   - Top 3 risks.
3. Keep it under 200 words for an owner and under 100 for an executive. Plain words, no internal labels.
4. Add the report to `reports_append` in a FOX_PATCH so it's kept with the project.

## Variants
- "update report" or "what changed since <date>": only what finished, started, got blocked, was decided or was
  answered since then, then what's next. Default since: the last report.
- "Teams card": the workspace page's Reports tab copies any report as an Adaptive Card.
- "decision log": list `lore` entries with date, decision and reason.
- "risk report": open risks by severity, each with its closure plan and owner.
- "roadmap": milestones with months, status and percent of tasks done.
