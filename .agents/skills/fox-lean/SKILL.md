---
name: fox-lean
description: Use before writing or changing code, adding a dependency or file, or proposing a design; applies THE_DEN.md §9.
---

# fox-lean

## Steps
1. List what's unclear and what you're assuming. Ask if a wrong guess would be costly; otherwise record the
   assumption in the bead description or the scout's `design.md`.
2. If the request looks like the wrong fix, say so once with the reason. Then follow the human's call.
3. Climb the ladder and stop at the first rung that works: skip it → configure it → use what's built in →
   extend an existing module → smallest new code inside `--scope`.
4. Write the check first: the exact command that proves the change (`./bin/fox test <filter>`).
5. Make only the changes the bead needs. Anything else becomes a new bead (`./bin/fox bead-new`).
6. Run the check, then `./bin/fox scope check` and `./bin/fox size`.
7. Report in a few lines: what changed, the check and its result, anything left open.
