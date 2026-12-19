---
name: fox-schedule
description: Use when the person asks to schedule, repeat, remind, set a cadence or rhythm, or run check-ins or reports automatically.
---

# fox-schedule

## Steps
1. Ask what should repeat, if it isn't clear. Suggest a light default: a Monday check-in, a Friday update report, and a
   monthly review or roundtable.
2. For each item, agree: what, which FOX command it runs (check in, status report, review, roundtable, risk audit),
   cadence (daily, weekly, every two weeks, monthly), day, time and owner.
3. Return them in `schedules_upsert` so the workspace page can make calendar events.
4. Explain how to make each one run:
   - If the person's AI app has scheduled tasks, give a ready-to-paste instruction for each item.
   - Otherwise: the workspace page's Team tab makes a calendar reminder (.ics) that says what to do.
   - In a repo, the `FOX scheduled report` workflow can write the update report on a schedule (opt-in).
5. Never create a schedule that sends messages or makes changes for someone without their say-so.
