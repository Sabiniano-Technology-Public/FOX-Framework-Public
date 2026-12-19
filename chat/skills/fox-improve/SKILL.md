---
name: fox-improve
description: Use when the person types "improve how we work", asks for a retro, or says something keeps going wrong in how the team plans, tracks or reports.
---

# fox-improve

## Steps
1. Ask two questions: What slowed us down or went wrong? What worked and should stay?
2. Look at the project for patterns: tasks stuck for a long time, tasks with no acceptance check, decisions with no
   source, the same question asked twice, reports nobody used.
3. Propose at most three changes. Each one is either:
   - a new or improved skill (`skills_upsert`), when the fix is "do this the same way every time", or
   - a decision (`lore_append`), when the fix is a rule ("every task gets a done-when check").
4. Keep what works. Don't add process that nobody asked for.
5. After the person agrees, return a FOX_PATCH. Suggest checking in on the change at the next roundtable.
