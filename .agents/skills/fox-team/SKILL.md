---
name: fox-team
description: Use before starting a non-trivial scout or task, or when a design needs review from several angles; runs a MetaGPT-style roundtable of personas.
---

# fox-team

## Steps
1. Read the scout (`scouts/<slug>/`) or the task, and `THE_DEN.md`.
2. Work through five personas in order, each building on the last, at most 5 lines each:
   - **Strategic lead**: goal, scope, what to cut.
   - **Architect**: design, boundaries, risks; record a reversing or significant decision with `./bin/fox lore`.
   - **Project manager**: split into beads under the size limit, with dependencies (`./bin/fox bead-new --dep …`).
   - **Engineer**: the smallest implementation and the tests to write first.
   - **Reviewer**: what could fail and what's unverified; record each as a gap (`./bin/fox gap add`).
3. If your tool can start subagents, give each persona its own subagent with only the context it needs, and keep
   the Reviewer separate from whoever built the work. Otherwise play the roles in turn.
4. For a harder, adversarial check, run the `fox-council` skill afterwards.
