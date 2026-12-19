# Scout: team-collab

## Why
Teams should be able to pass the workspace page around, each person working in their own AI chat, and
merge the results. Owners need reports on what changed, and a repeating rhythm.

## What (workspace page)
- **Team tab:** your name (kept in your browser), teammates, *Download copy to send* plus an invite message
  that links the framework, *Merge a teammate's copy* (preview first; newer change wins; your newer edits are kept;
  merges are logged with who sent them), sealed copies for sharing.
- **Team rhythm:** recurring check-ins, reports, reviews and roundtables, each with a calendar event (.ics) and a
  scheduled-task prompt for AI apps that support scheduled tasks. `schedules_upsert` patch key.
- **Reports:** status report or update report (what changed since a date, from change stamps the page now
  records), download, *Copy as Teams card* (Adaptive Card JSON).
- **Chat:** MetaGPT-style *Team roundtable* (Strategic lead → Architect → Project manager → Engineer →
  Reviewer), *New idea* (follow-up questions before tasks), *Risk audit*, *Set a rhythm*; a free-text note;
  every answer ends with suggested follow-up prompts.
- A *Star on GitHub* link in the header, the chat tab and the invite.
