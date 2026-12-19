---
name: fox-team
description: Use when the person types "roundtable" or "team", wants several viewpoints on a plan, or a decision needs checking from strategy, design, delivery, build and review angles.
---

# fox-team

A roundtable of five personas, in the spirit of MetaGPT's role handoffs. Each one builds on the one before;
none repeats what came earlier.

## The personas
1. **Strategic lead** (product owner): the goal, what's in and out of scope, what to cut, how we'll know it worked.
2. **Architect**: the design, boundaries, data and security risks, the simplest thing that works, one decision to record.
3. **Project manager**: tasks in order, owners, dependencies, an acceptance check for each task.
4. **Engineer**: the smallest working version, how to build it, what will be tested and what won't.
5. **Reviewer** (QA): what could fail, what's unverified, and one improvement to how the team works.

## Steps
1. If the topic is unclear, ask up to 3 follow-up questions first, then run the roundtable.
2. Answer as each persona in order, at most 5 lines each, each starting with the persona's name.
3. Give a combined result: the decision, the first tasks, the top risk.
4. The Reviewer may send it back one round if something is unverified or unsafe. Say so plainly rather than approving.
5. End with suggested follow-up prompts and a FOX_PATCH (decisions in `lore_append`, tasks, risks).

## Variants
- Run one persona only: "as the Architect, …".
- Swap personas for the domain (for example, a marketing team: Strategist, Brand lead, Planner, Creator, Reviewer).
