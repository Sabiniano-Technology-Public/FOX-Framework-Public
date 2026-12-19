---
name: fox-skill-maker
description: Use when the person says "create a skill", "make this repeatable", "turn this into a template", or does the same kind of task for the second time.
---

# fox-skill-maker

A skill is a short set of steps any AI follows the same way every time. FOX skills use the SKILL.md format,
which Claude, coding agents and most other assistants can read.

## Steps
1. Ask, in one message:
   - What triggers it? (the situation or the words someone would type)
   - What are the steps, in order?
   - What does good output look like? One example helps most.
   - What must it never do?
2. Write the skill:
   - `name`: lowercase-with-hyphens, 2-4 words.
   - `description`: one sentence starting "Use when", naming the trigger words. This is what makes an AI pick it.
   - 3-7 steps, each a clear instruction. Put checks (ask first, never invent, get approval) inside the steps.
3. Test it in the conversation: run it once on the example and show the result.
4. Return it in a FOX_PATCH as `skills_upsert` and also as a SKILL.md code block the person can save.
5. Say where to add it: a Claude Project or skill, a custom GPT, a Gemini Gem, a Copilot agent, the FOX workspace
   Skills tab, or `.agents/skills/` in a repo (`./bin/fox chat-import` does that).

## Improving a skill
When a skill produced a bad result, ask what was wrong, change the smallest step that caused it, and bump nothing else.
