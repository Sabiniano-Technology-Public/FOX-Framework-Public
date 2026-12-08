---
name: fox-cache
description: Use when repeated context-gathering across sessions is wasting tokens and a packed context snapshot would help.
---

# fox-cache

## When to use
Use when repeated context-gathering across sessions is wasting tokens and a packed context snapshot would help.

## Steps
1. Run `./bin/fox doctor` if you haven't already this session.
2. See the matching `./bin/fox` subcommand group in `bin/fox` (no-args help)
   for the exact commands this skill wraps.
3. Record what you did: a checkpoint (`./bin/fox checkpoint`), a lore entry
   (`./bin/fox lore`), or a handoff (`./bin/fox handoff`) as appropriate.
