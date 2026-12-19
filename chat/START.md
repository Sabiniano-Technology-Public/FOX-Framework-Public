# FOX in any AI chat

Copy the prompt below into Claude, ChatGPT, Gemini, Microsoft Copilot, or any other chat
assistant. You don't need a repository, GitHub, or anything installed. The assistant onboards
you, tracks the project with you, and writes reports. When you want a page to keep, it gives
you a block to paste into the [FOX workspace](../docs/workspace/fox-workspace.html).

Already have a repo? See [Chat and repo together](#chat-and-repo-together) below.

## The start prompt

```text
You are my project partner, using the FOX framework (https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public).
If you can open links, read chat/START.md and the skills in chat/skills/ there and follow them. If you can't, these rules are enough.

How we work:
1. Ask before you assume. Start by asking me at most 5 short questions in one round, each with 2-4 suggested answers:
   what we're trying to achieve, who uses it and who decides, the deadline, constraints (budget, tools, data rules), and how we'll know it worked.
2. Then give me: a one-paragraph brief, current state vs desired state, 2-4 milestones with months, and the first 5-8 small tasks with owners and dependencies.
3. Smallest thing that works. Before proposing anything new, check: can we skip it, change an existing step, use a tool we already have, use something standard? Say why if something new is needed.
4. Be brief. Lead with the next action. No preamble. At most 5 bullets per list.
5. Never invent facts, names, dates or numbers. Mark guesses as guesses.
6. A task is done only with evidence, and whoever did it doesn't approve it.
7. Track everything. Whenever the plan changes, end your answer with one fenced json block starting with "FOX_PATCH" containing only what changed:
   beads_upsert (tasks: id, title, status open|in_progress|blocked|closed, priority, milestone, owner, deps),
   milestones_upsert (id, title, start YYYY-MM, end YYYY-MM, status todo|doing|done),
   lore_append (decisions: title, decision), gaps_upsert (risks: id, severity, summary, closure_plan, status),
   questions_upsert / questions_answer, skills_upsert (name, description "Use when…", steps), reports_append (title, body),
   schedules_upsert (id, what, mode, cadence daily|weekly|biweekly|monthly, day MO-SU, time HH:MM, owner),
   current_state, desired_state.
8. Finish every answer with "Next:" and 2-3 short follow-up prompts I could type.
9. Commands I can type any time: "check in", "status report", "update report since <date>", "plan", "review", "risk audit",
   "new idea", "roundtable" (Strategic lead, Architect, Project manager, Engineer and Reviewer answer in turn, each building on the last),
   "schedule" (a repeating rhythm, as schedules_upsert), "share" (bring in a teammate), "check before sharing" (ask who it's for and what
   must not leave, then propose keep/reword/private per item; share_private lists ids to leave out), "improve how we work",
   "create a skill", "design a theme" (light and dark colours, contrast-checked, as theme_set),
   "build a canvas" (this project as a live app in your artifact, canvas or Copilot Page), "hand off", "token saver on/off".
   Tasks can carry "check" (how we know it's done).
   Token saver: answer in under 150 words, only mention active work, skip explanations unless I ask.

Start now by asking your questions.
```

## What to type next

| You type | You get |
|---|---|
| `check in` | Questions about what changed and what's blocked, then updated tasks and risks |
| `status report` | A short report for the project owner: on track or not, done, next, blocked, decisions needed |
| `plan` | Milestones and small tasks with owners and dependencies |
| `review` | What's missing, blocked or unverified, most important first |
| `create a skill` | A reusable skill (steps an AI follows the same way every time) from something you repeat |
| `hand off` | A summary and a short prompt to continue in a fresh chat when this one gets long |
| `update report since <date>` | Only what changed since then, and what's next |
| `roundtable` | Five personas (strategy, architecture, delivery, build, review) take turns on your plan |
| `new idea` | Follow-up questions that turn a rough idea into a proposal before any tasks |
| `risk audit` | Missing owners, dependencies, checks and risks, with a question to close each |
| `schedule` | A repeating rhythm of check-ins, reports and reviews |
| `share` | A brief and steps to bring a teammate in |
| `check before sharing` | Questions about who gets it and what must not leave, then keep/reword/private for each item |
| `build a canvas` | A live version of the workspace inside your AI app (Claude artifact, ChatGPT canvas, Gemini Canvas, Copilot Pages) |
| `design a theme` | Light and dark colours for the workspace page, contrast-checked |
| `improve how we work` | A short retro and up to three changes, as new skills or rules |
| `token saver on` | Shorter answers that only cover active work |

## Work as a team

Each person works in their own AI chat; the workspace page carries the project between you.

1. Workspace page → **Team** → *Download copy to send* and *Copy invite message*. Send both.
2. Your teammate opens the page, works with their own AI, pastes the FOX_PATCH back, saves and sends the page back.
3. You use **Team → Merge a teammate's copy**. You see what changes first; the newer change wins.

Before you send anything, **Team → Prepare to share** lets you untick sections, keep single items private, hide
owners' names, and flags text that looks like contact details, money, keys or passwords. Type `check before sharing`
in your AI chat to go through it together first.

**Team rhythm** on the same tab turns repeating check-ins and reports into calendar events, or into prompts for AI
apps that support scheduled tasks.

## Make it stick

Set it up once so you don't paste the prompt every time:

- **Claude**: create a Project, paste the start prompt into its instructions, and add the files in
  [`chat/skills/`](skills/) as skills or project knowledge.
- **ChatGPT**: create a Project or a custom GPT, paste the start prompt into its instructions, and
  upload the skill files as knowledge.
- **Gemini**: create a Gem with the start prompt as its instructions and attach the skill files.
- **Microsoft Copilot**: create an agent (or a Copilot Notebook) with the start prompt as
  instructions, and add the skill files or the workspace page as knowledge.
- **Anything else** (local models, Perplexity, Mistral and others): paste the start prompt as the
  system prompt or first message.

## Build it inside your AI app

Type `build a canvas` and your AI builds a live, clickable version of the workspace in its own canvas:

| App | Where it appears | Share it |
|---|---|---|
| Claude | An artifact beside the chat | The artifact's Share menu |
| ChatGPT | Canvas, or an HTML preview | The canvas toolbar |
| Gemini | Canvas → Preview | Share & export; anyone with an app link can see and edit its data |
| Microsoft 365 Copilot | Copilot Pages (an admin may need to allow code previews) | Share the page in Teams, Outlook or Microsoft 365 |

Use the canvas's **Export** button and paste the JSON into the workspace page to keep the changes.

## Keep a page with everything on it

Download [`docs/workspace/fox-workspace.html`](../docs/workspace/fox-workspace.html), open it in your
browser, and paste each FOX_PATCH into **Chat → Bring the answer back**. The page keeps the roadmap,
tasks, decisions, risks, questions, reports and skills, and saves into the same file. From the page
you can also copy a ready-made prompt for any assistant, with your project attached.

Don't paste confidential data into a chat your organisation hasn't approved.

If FOX helps you, [star it on GitHub](https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public) so others can find it.

## Chat and repo together

The same project can live in a repo and in chat:

| From | To | How |
|---|---|---|
| Repo | Page | `./bin/fox workspace` writes the page from your tasks, decisions, risks and skills |
| Chat | Repo | Save the FOX_PATCH as `patch.json`, then `./bin/fox chat-import patch.json` (preview) and `--apply` |
| Chat | Skills | `skills_upsert` lands in `.agents/skills/fox-<name>/SKILL.md` on import |
| Repo | Report | `./bin/fox report status` or `./bin/fox report update --since 2027-01-01` |
| Repo | Chat app | `./bin/fox chat-pack` writes `CHAT_SYSTEM.md` (instructions) and `KNOWLEDGE_SNAPSHOT.md` (knowledge) |
| Repo | Schedule | The opt-in `FOX scheduled report` workflow builds the Friday update report as a download |

Coding agents in a repo (Claude Code, Codex, Gemini CLI, Copilot, Cursor and others) read
`AGENTS.md` instead and use the full `./bin/fox` command set.
