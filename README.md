<div align="center">
  <img src="docs/assets/logo.svg" width="72" alt="FOX logo" />
  <h1>FOX — Focus Orchestration &amp; eXecution</h1>
  <p><em>Plan, track and report on any project with any AI: in a chat, in one HTML page, or in a Git repository.</em></p>

  [![Start in any AI chat](https://img.shields.io/badge/Start-in%20any%20AI%20chat-f97316?style=for-the-badge)](#start-in-any-ai-chat)
  [![Open the workspace](https://img.shields.io/badge/Open-workspace%20page-10b981?style=for-the-badge)](https://sabiniano-technology-public.github.io/FOX-Framework-Public/docs/workspace/fox-workspace.html)
  [![Use in a repo](https://img.shields.io/badge/Use-in%20a%20repo-334155?style=for-the-badge&logo=git&logoColor=white)](#use-it-in-a-git-repository)
  [![Skills](https://img.shields.io/badge/Skills-for%20any%20AI-fbbf24?style=for-the-badge)](chat/skills/)
  [![Website](https://img.shields.io/badge/Website-sabiniano.tech-090a0d?style=for-the-badge)](https://sabiniano.tech/)

  [![GitHub stars](https://img.shields.io/github/stars/Sabiniano-Technology-Public/FOX-Framework-Public?style=social)](https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public/stargazers)
  <sub>If FOX helps you, a star helps other people find it.</sub>

  [![Claude](https://img.shields.io/badge/Open%20in-Claude-d97757?style=for-the-badge&logo=anthropic&logoColor=white)](https://claude.ai/new?q=Use%20the%20FOX%20framework%3A%20read%20https%3A//github.com/Sabiniano-Technology-Public/FOX-Framework-Public/blob/main/chat/START.md%20and%20follow%20its%20start%20prompt.%20Begin%20by%20asking%20me%20your%20questions.)
  [![ChatGPT](https://img.shields.io/badge/Open%20in-ChatGPT-10a37f?style=for-the-badge&logo=openai&logoColor=white)](https://chatgpt.com/?q=Use%20the%20FOX%20framework%3A%20read%20https%3A//github.com/Sabiniano-Technology-Public/FOX-Framework-Public/blob/main/chat/START.md%20and%20follow%20its%20start%20prompt.%20Begin%20by%20asking%20me%20your%20questions.)
  [![Gemini](https://img.shields.io/badge/Open-Gemini-4285f4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://gemini.google.com/app)
  [![Microsoft Copilot](https://img.shields.io/badge/Open-Copilot-0078d4?style=for-the-badge)](https://copilot.microsoft.com/)

  <sub>Claude and ChatGPT open with a starter prompt filled in. For Gemini, Copilot and others, copy the prompt below and paste it.</sub>

  ![Requires](https://img.shields.io/badge/repo%20mode-git%20%2B%20node%2018%2B-informational)
  ![Chat mode](https://img.shields.io/badge/chat%20mode-nothing%20to%20install-brightgreen)
  ![License: MIT](https://img.shields.io/badge/license-MIT-lightgrey)
  ![MCP](https://img.shields.io/badge/MCP-server%20included-38bdf8)
</div>

This project uses FOX to track its own proposals, tasks and decisions.

[Built with FOX Framework](https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public) · [Sabiniano Technology](https://sabiniano.tech/) · [Connect with Shiy](https://links.sabiniano.tech/)

<!-- FOX:STATUS:START -->
**Open change proposals:** 1 · **Ready tasks:** 3/13 · **Open gaps:** 0 · **Open discrepancies:** 0 · _Updated 2026-12-16T06:52:58.898Z_
<!-- FOX:STATUS:END -->

## Pick your path

| You want | Do this |
|---|---|
| To plan with any AI chat, with nothing to install | Copy the [start prompt](#start-in-any-ai-chat) into a new chat |
| A live, clickable board inside Claude, ChatGPT, Gemini or Copilot | Copy a [build prompt](#build-a-live-shareable-app-in-your-ai) |
| One file to keep, share with a team and work on offline | Open the [workspace page](https://sabiniano-technology-public.github.io/FOX-Framework-Public/docs/workspace/fox-workspace.html) and download it |
| Coding agents and tracking in a Git repository | See [Use it in a Git repository](#use-it-in-a-git-repository) |

## Start in any AI chat

No repository, no install. Works in Claude, ChatGPT, Gemini, Microsoft Copilot, and any other chat
assistant, including local models.

1. **Copy the prompt** (use the copy button on the block) and paste it into a new chat.
2. **Answer the questions.** You get a brief, milestones, tasks, risks and a block called `FOX_PATCH`.
3. **Keep it.** Paste each `FOX_PATCH` into the [workspace page](https://sabiniano-technology-public.github.io/FOX-Framework-Public/docs/workspace/fox-workspace.html)
   (**Chat → Bring the answer back**) to keep a roadmap, task board, decisions, risks, reports and skills in one file.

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

<details>
<summary><b>Prompts to copy for later</b></summary>

Type these in the same chat, or paste them into a new one together with your workspace (**Chat → Copy prompt**).

| Goal | Prompt |
|---|---|
| Progress update | `check in` |
| Report for your manager or client | `status report for <who>, under 150 words` |
| Decision log or risk report | `decision log` · `risk report` |
| Plan or re-plan | `plan the next milestone as small tasks with owners` |
| Find problems | `review: what is missing, blocked or unverified?` |
| Make something repeatable | `create a skill for <task you repeat>` |
| Before you send it to anyone | `check before sharing` |
| Fix how the team works | `improve how we work` |
| A live board inside your AI app | `build a canvas` |
| Shorter answers | `token saver on` |
| Chat getting long | `hand off` (then paste the result into a new chat) |
| Bring a repo into chat | `Here is my FOX workspace page / HANDOFF.md. Onboard me and check in.` |

</details>

<details>
<summary><b>Make it permanent in your AI app</b></summary>

Put the prompt above into the instructions, and add [`chat/skills/`](chat/skills/) as knowledge or skills:
a **Claude** Project or skills, a **ChatGPT** Project or custom GPT, a **Gemini** Gem, or a **Microsoft Copilot**
agent. Details in [`chat/START.md`](chat/START.md#make-it-stick).

</details>

<details>
<summary><b>Skills (13)</b></summary>

Skills are steps an AI follows the same way every time. They use the `SKILL.md` format, so the same file
works in chat apps, in the workspace page and in coding agents.

| Skill | Use it to |
|---|---|
| [`fox-start`](chat/skills/fox-start/SKILL.md) | Onboard a new or existing project in one round of questions |
| [`fox-checkin`](chat/skills/fox-checkin/SKILL.md) | Update progress, blockers and decisions |
| [`fox-report`](chat/skills/fox-report/SKILL.md) | Write status, decision, risk and roadmap reports |
| [`fox-skill-maker`](chat/skills/fox-skill-maker/SKILL.md) | Turn any repeated task into a new skill |
| [`fox-lean`](chat/skills/fox-lean/SKILL.md) | Keep solutions small and answers short (token saver) |
| [`fox-handoff-chat`](chat/skills/fox-handoff-chat/SKILL.md) | Move to a fresh chat or another AI without losing anything |
| [`fox-team`](chat/skills/fox-team/SKILL.md) | Run a roundtable: Strategic lead, Architect, Project manager, Engineer and Reviewer take turns |
| [`fox-schedule`](chat/skills/fox-schedule/SKILL.md) | Set a repeating rhythm of check-ins, reports and reviews |
| [`fox-collaborate`](chat/skills/fox-collaborate/SKILL.md) | Bring in teammates and combine their updates |
| [`fox-share-check`](chat/skills/fox-share-check/SKILL.md) | Before sharing: who it's for, what must not leave, keep/reword/private for each item |
| [`fox-improve`](chat/skills/fox-improve/SKILL.md) | A short retro that turns lessons into skills or rules |
| [`fox-theme`](chat/skills/fox-theme/SKILL.md) | Design a readable light and dark colour theme for the workspace page |
| [`fox-canvas`](chat/skills/fox-canvas/SKILL.md) | Build the workspace as a live app in a Claude artifact, ChatGPT canvas, Gemini Canvas or Copilot Page |

Coding agents get the same ideas as repo skills: [`fox-report`](.agents/skills/fox-report/SKILL.md) and
[`fox-team`](.agents/skills/fox-team/SKILL.md) (personas as subagents, with a separate reviewer).

</details>

## Build a live, shareable app in your AI

Copy the prompt for your app into a new chat. Your AI asks a few questions, then builds a clickable FOX workspace you can share. Use the app's **Export** button to keep changes, and paste the JSON into the [workspace page](https://sabiniano-technology-public.github.io/FOX-Framework-Public/docs/workspace/fox-workspace.html) or another chat. All four prompts are also in [`chat/BUILD-APP.md`](chat/BUILD-APP.md).

<details>
<summary><b>Claude: build it in Claude artifacts</b></summary>

```text
Build me a live FOX workspace app for my project, as a Claude artifact.
Use the FOX framework (https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public); if you can open links, follow chat/skills/fox-canvas/SKILL.md there.

1. First ask me at most 5 short questions (goal, who uses it and who decides, deadline, constraints, how we'll know it
   worked), each with 2-4 suggested answers. If I paste a FOX state JSON or a FOX_PATCH instead, use that and skip the questions.
2. Then build one self-contained interactive HTML app: inline CSS and JavaScript, no external scripts, fonts or network
   requests. Show every piece of my text as text, never as HTML.
3. Tabs: Overview (goal, a readiness score with its parts, current vs desired state) · Roadmap (milestones as month bars) ·
   Tasks (a board: To do, In progress, Blocked, Done; add, edit and move tasks; a "done when" check on each) · Decisions ·
   Risks · Questions (answer in place) · Reports (a status report and a "what changed since" report, each with Copy) ·
   Bring back (paste a FOX_PATCH or state JSON and apply it).
4. A light and dark mode toggle, readable form controls and dropdowns in both, and a layout that works on a phone.
5. Keep all data in one JSON object, with Export (shows the JSON to copy) and Import (paste JSON), so the project can move to
   the full FOX workspace page or another AI.
6. A footer: "Built with the FOX Framework", linking to https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.
7. When it's built, tell me how to share it from the artifact's Share menu, and remind me to Export the JSON to keep changes.
```

</details>

<details>
<summary><b>ChatGPT: build it in ChatGPT canvas</b></summary>

```text
Build me a live FOX workspace app for my project, as a ChatGPT canvas (use canvas; if canvas isn't available, give it as one HTML code block I can preview).
Use the FOX framework (https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public); if you can open links, follow chat/skills/fox-canvas/SKILL.md there.

1. First ask me at most 5 short questions (goal, who uses it and who decides, deadline, constraints, how we'll know it
   worked), each with 2-4 suggested answers. If I paste a FOX state JSON or a FOX_PATCH instead, use that and skip the questions.
2. Then build one self-contained interactive HTML app: inline CSS and JavaScript, no external scripts, fonts or network
   requests. Show every piece of my text as text, never as HTML.
3. Tabs: Overview (goal, a readiness score with its parts, current vs desired state) · Roadmap (milestones as month bars) ·
   Tasks (a board: To do, In progress, Blocked, Done; add, edit and move tasks; a "done when" check on each) · Decisions ·
   Risks · Questions (answer in place) · Reports (a status report and a "what changed since" report, each with Copy) ·
   Bring back (paste a FOX_PATCH or state JSON and apply it).
4. A light and dark mode toggle, readable form controls and dropdowns in both, and a layout that works on a phone.
5. Keep all data in one JSON object, with Export (shows the JSON to copy) and Import (paste JSON), so the project can move to
   the full FOX workspace page or another AI.
6. A footer: "Built with the FOX Framework", linking to https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.
7. When it's built, tell me how to share it from the canvas toolbar, and remind me to Export the JSON to keep changes.
```

</details>

<details>
<summary><b>Gemini: build it in Gemini Canvas</b></summary>

```text
Build me a live FOX workspace app for my project, as a Gemini Canvas app (use Canvas and show the preview).
Use the FOX framework (https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public); if you can open links, follow chat/skills/fox-canvas/SKILL.md there.

1. First ask me at most 5 short questions (goal, who uses it and who decides, deadline, constraints, how we'll know it
   worked), each with 2-4 suggested answers. If I paste a FOX state JSON or a FOX_PATCH instead, use that and skip the questions.
2. Then build one self-contained interactive HTML app: inline CSS and JavaScript, no external scripts, fonts or network
   requests. Show every piece of my text as text, never as HTML.
3. Tabs: Overview (goal, a readiness score with its parts, current vs desired state) · Roadmap (milestones as month bars) ·
   Tasks (a board: To do, In progress, Blocked, Done; add, edit and move tasks; a "done when" check on each) · Decisions ·
   Risks · Questions (answer in place) · Reports (a status report and a "what changed since" report, each with Copy) ·
   Bring back (paste a FOX_PATCH or state JSON and apply it).
4. A light and dark mode toggle, readable form controls and dropdowns in both, and a layout that works on a phone.
5. Keep all data in one JSON object, with Export (shows the JSON to copy) and Import (paste JSON), so the project can move to
   the full FOX workspace page or another AI.
6. A footer: "Built with the FOX Framework", linking to https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.
7. When it's built, tell me how to share it with Share & export, and warn me that anyone with a shared app link can see and edit its data.
```

</details>

<details>
<summary><b>Microsoft 365 Copilot: build it in Copilot Pages</b></summary>

```text
Build me a live FOX workspace app for my project, as an interactive app in a Copilot Page (Microsoft 365 Copilot Chat: write the code so it opens as a code-enabled page).
Use the FOX framework (https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public); if you can open links, follow chat/skills/fox-canvas/SKILL.md there.

1. First ask me at most 5 short questions (goal, who uses it and who decides, deadline, constraints, how we'll know it
   worked), each with 2-4 suggested answers. If I paste a FOX state JSON or a FOX_PATCH instead, use that and skip the questions.
2. Then build one self-contained interactive HTML app: inline CSS and JavaScript, no external scripts, fonts or network
   requests. Show every piece of my text as text, never as HTML.
3. Tabs: Overview (goal, a readiness score with its parts, current vs desired state) · Roadmap (milestones as month bars) ·
   Tasks (a board: To do, In progress, Blocked, Done; add, edit and move tasks; a "done when" check on each) · Decisions ·
   Risks · Questions (answer in place) · Reports (a status report and a "what changed since" report, each with Copy) ·
   Bring back (paste a FOX_PATCH or state JSON and apply it).
4. A light and dark mode toggle, readable form controls and dropdowns in both, and a layout that works on a phone.
5. Keep all data in one JSON object, with Export (shows the JSON to copy) and Import (paste JSON), so the project can move to
   the full FOX workspace page or another AI.
6. A footer: "Built with the FOX Framework", linking to https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.
7. When it's built, tell me how to share the page in Teams, Outlook or Microsoft 365, and that my admin may need to allow code previews in Copilot Pages.
```

</details>

## Work with a team

<details>
<summary><b>Share, merge, report and keep a rhythm</b></summary>

Everyone works in their own AI chat; one HTML page carries the project between you.

1. **Prepare:** **Team → Prepare to share**: choose the sections, keep single items private, hide owners' names. A
   scan flags anything that looks like contact details, money, keys or passwords. Type `check before sharing` in
   your AI chat to review it together first.
2. **Share:** *Download copy to send* and *Copy invite message* (it links this repo). Use *Sealed copy* for
   anything confidential.
3. **Work:** your teammate opens the page, picks a mode in **Chat** (Check in, New idea, Team roundtable…), opens
   their own AI app, pastes the answer back and saves.
4. **Merge:** **Team → Merge a teammate's copy** shows what changes before you apply it. The newer change wins and
   your newer edits are kept.
5. **Report:** **Reports** builds a status report or an update report (what changed since a date). Download it, or
   *Copy as Teams card* for Microsoft Teams.
6. **Rhythm:** **Team rhythm** turns repeating check-ins and reports into calendar events, or prompts for AI apps
   that support scheduled tasks. In a repo, the opt-in `FOX scheduled report` workflow builds the Friday report.

</details>

<details>
<summary><b>Chat, page and repo: one project</b></summary>

| You have | Start with | Move it |
|---|---|---|
| Only a chat app | The prompt above | Paste `FOX_PATCH` into the workspace page; save the page |
| The workspace page | **Chat → Open Claude / ChatGPT / Gemini / Copilot** | The page copies your project into the prompt |
| A terminal and a repo | `./bin/fox onboard`, then `./bin/fox checkin` as you go | `./bin/fox sync` rebuilds the page and chat pack (git-ignored `*.local` files) |
| A Git repo | [`fox init` or `fox bootstrap`](#use-it-in-a-git-repository) | `./bin/fox workspace` makes the page from the repo; `./bin/fox chat-import patch.json --apply` brings chat changes back |
| A chat app you set up once | `./bin/fox chat-pack` | Add `CHAT_SYSTEM.md` as instructions and `KNOWLEDGE_SNAPSHOT.md` as knowledge |
| A manager who wants updates | `./bin/fox report update --since 2027-01-01` | Or the workspace page's **Reports** tab |

</details>

## Use it in a Git repository

FOX is also a small Node.js command-line tool for repositories, so coding agents (Claude Code, Codex, Gemini CLI, Copilot, Cursor and others) follow the same plan with gates and tests.

<details>
<summary><b>What FOX does in a repository</b></summary>

FOX is a single Node.js command-line tool — `./bin/fox` — that reads and writes
project state stored as Markdown, YAML, JSON and JSONL inside a Git repository:

- change proposals in `scouts/`
- a dependency-aware task list in `.beads/issues.jsonl`
- numbered decision records in `lore/`
- source provenance and known risks in `evidence/` and `risk/`
- one agent manual, `AGENTS.md`, mirrored to the per-tool files

It also installs the standard Git hooks that reject secret-shaped lines and
files outside a claimed task's scope. Nothing runs as a service: no database, no
daemon, no container, and no packages fetched at runtime. The two requirements
are **Git** and **Node.js 18 or newer** — the CLI uses only the Node standard
library, so there is no `npm install`.

The file formats are plain enough to read with `cat`, which means the repository
stays usable if the CLI is not available. The formats are specified in
[`docs/REGISTER-SCHEMAS.md`](docs/REGISTER-SCHEMAS.md).

The design borrows from [OpenSpec](https://github.com/Fission-AI/OpenSpec),
[GitHub Spec Kit](https://github.com/github/spec-kit),
[Beads](https://github.com/gastownhall/beads) and
[MADR](https://adr.github.io/madr/); see `ATTRIBUTION.md`.

</details>

<details>
<summary><b>Install: new or existing repository</b></summary>

### New repository: `fox init`

`fox init` writes the minimum a repository needs to start:

| Path | What it is |
|---|---|
| `AGENTS.md` | the agent manual |
| `.beads/issues.jsonl` | the task list, empty |
| `HANDOFF.md` | the file `fox handoff` regenerates each session |
| `.git/hooks/pre-commit`, `pre-push` | secret and scope checks |

Everything else is an opt-in module: `tracks/`, `lore/`, `sprints/`,
`evidence/`, `risk/` and `authority/`. Add them with `--full`, `--modules
lore,risk` or `./bin/fox enable <module>` later. `--mirrors` also writes the
per-tool copies of `AGENTS.md` (`CLAUDE.md`, `GEMINI.md`, `QWEN.md`,
`.windsurfrules`, `.junie/guidelines.md`, `.github/copilot-instructions.md`).

```sh
git clone --depth 1 https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.git /tmp/fox
cp -r /tmp/fox/bin /tmp/fox/scripts /tmp/fox/router /tmp/fox/mcp .
./bin/fox init --full
./bin/fox enable --list        # the six modules, with a one-line description each
```

### Existing repository: `fox bootstrap`

Bootstrap is additive: it appends marked blocks to files you already have,
skips files it does not own, applies one commit on `fox/bootstrap`, and records
what it wrote in `.fox/bootstrap-manifest.json` so `--undo` can remove it.

```sh
node /tmp/fox/bin/fox bootstrap .            # plan only — writes nothing
node /tmp/fox/bin/fox bootstrap . --apply    # apply on branch fox/bootstrap
```

The installer wraps the same commands. It prints the source URL, the ref it
checked out, the resolved commit, the sha256 of `bin/fox` and the complete list
of paths before it writes anything:

```sh
curl -fsSL -o install.sh https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.sh
sh install.sh
```

```powershell
irm https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.ps1 -OutFile install.ps1
.\install.ps1
```

Two environment variables make the fetch verifiable: `FOX_REF` pins a tag,
branch or commit, and `FOX_BIN_SHA256` aborts the install if the fetched
`bin/fox` does not match. The script itself is fetched over HTTPS and nothing
verifies it, so download and read it rather than piping it into a shell.

</details>

<details>
<summary><b>Working on a repository that uses FOX</b></summary>

```sh
./bin/fox doctor                 # environment and repository health
./bin/fox ready                  # tasks with every dependency closed
./bin/fox scout new add-search   # a change proposal: proposal, design, tasks
./bin/fox bead-new --scope "src/**,test/**" --require-test-first "Add search"
./bin/fox claim bd-5ead51        # record who is working on it
./bin/fox checkpoint add-search step-2 ok
./bin/fox close bd-5ead51 --test-evidence "npm test -> 5 passed"
./bin/fox sync                   # regenerate TRAILS.md, REPO_MAP.md, HANDOFF.md
```

</details>

<details>
<summary><b>Core files</b></summary>

| File or folder | Standard term | What it holds |
|---|---|---|
| `THE_DEN.md` | repository rules | Short numbered rules every agent follows |
| `AGENTS.md` | agent manual | The instructions the tools read; mirrors are generated |
| `tracks/<name>.md` | current-state spec | What the system does today, one file per area |
| `scouts/<slug>/` | change proposal | `proposal.md`, `design.md`, `tasks.md` for one change |
| `.beads/issues.jsonl` | task list | One JSON object per task, with `deps`, `scope`, gates |
| `lore/0001-<slug>.md` | decision record (ADR) | Context, decision, consequences, alternatives rejected |
| `sprints/sprint-NN.md` | timebox | Dates, committed tasks, token and USD budgets |
| `evidence/sources.jsonl` | provenance register | Claims with a source and a precedence tier |
| `evidence/discrepancies.jsonl` | conflict register | Two sources that disagree, open until resolved |
| `risk/gaps.jsonl` | risk register | Known risks with severity, owner and closure plan |
| `authority/register.jsonl` | ownership register | Which repository is canonical for a subject |
| `sessions/<agent>/<date>.md` | work log | Redacted narrative of a session |
| `TRAILS.md`, `REPO_MAP.md`, `COMMANDS.md`, `HANDOFF.md` | generated views | Derived by `sync` / `introspect`; do not edit |

Identifiers keep their existing names (`scout`, `bead`, `lore`, …) for
compatibility. [`docs/vocabulary.md`](docs/vocabulary.md) lists the rules a new
identifier has to follow.

</details>

<details>
<summary><b>Gates</b></summary>

Gates are per task, attached when the task is created:

```sh
./bin/fox bead-new --require-evidence "Ship the pilot dashboard"
./bin/fox close bd-5ead51 --evidence "https://link-to-proof"

./bin/fox bead-new --require-test-first "Fix the race condition"
./bin/fox close bd-5ead51 --test-evidence "npm test -> 14 passed"

./bin/fox bead-new --scope "scripts/**,docs/*.md" "Refactor the YAML lib"
./bin/fox scope check        # or via the pre-commit hook
```

A task can carry all three, or none. `--force` closes a gated task anyway and
records the exception on it. `./bin/fox status <id> <state>` moves a task
through `planned`, `ready`, `open`, `in_progress`, `blocked`, `in_review`,
`closed` and `hold`.

</details>

<details>
<summary><b>Evidence, risk and authority</b></summary>

```sh
./bin/fox source add --kind live_read "Cluster has 3 nodes"
./bin/fox source precedence S-001 S-002
./bin/fox discrepancy add "claim A" --vs "claim B" --sources S-001,S-002
./bin/fox discrepancy resolve D-01 "confirmed via live read"
./bin/fox gap add --severity high --owner alice "backup success unproven"
./bin/fox gap resolve G-001 "cron fixed, verified nightly run"
./bin/fox authority add --repo org/other-repo "billing roadmap"
./bin/fox authority check "billing roadmap"
```

Source precedence, strongest first: `live_read` > `dated_result` >
`audit_runbook` > `design_conversation` > `generated_illustration`.

</details>

<details>
<summary><b>Tests and hooks</b></summary>

`./bin/fox test` runs `test/*.test.mjs` with Node's built-in test runner. Each
file runs in a throwaway sandbox repository, so the suite never touches this
repository's real `.beads/`, `evidence/` or `sessions/` data. Secret-shaped
fixtures are assembled at runtime, so the secret scan never has to be bypassed
to commit the suite.

```sh
./bin/fox test                 # whole suite
./bin/fox test scope           # files whose name contains "scope"
./bin/fox test --coverage
```

CI runs the suite on Ubuntu, macOS and Windows with Node 20 and 22, plus
`doctor`, `sweep`, `contract`, a CLI smoke test and an MCP smoke test. Two more
steps keep the loop honest: `fox tdd` fails a closed test-first task with no
test result, and `fox size` fails a change over 25 files or 1,000 lines.

Hooks are installed by `fox init`, by `fox claim` (if they are missing or stale)
and by `./bin/fox hooks install`. An existing hook of yours is backed up to
`<hook>.pre-fox-backup` and chained, never replaced silently.

| Hook | Rejects | One-off override |
|---|---|---|
| `pre-commit` | staged lines that look like API keys or private keys; files outside the claimed task's `--scope` | `FOX_ALLOW_SECRET=1`, `FOX_ALLOW_OUT_OF_SCOPE=1` |
| `pre-push` | outgoing commits that add secret-shaped lines; `burrows/*.private*` files while Pages is on | `FOX_ALLOW_PUSH=1` |

```sh
./bin/fox hooks                  # installed / stale / missing / foreign
./bin/fox hooks install --dry-run
./bin/fox hooks uninstall        # removes FOX hooks, restores any original
```

</details>

<details>
<summary><b>Command reference</b></summary>

`./bin/fox` with no arguments prints the full list. The main groups:

```
Setup        init [--full|--modules X] [--mirrors] [--dry-run] | enable <module>
             customize | brand | doctor | introspect | mcp setup|test
Tasks        ready | list | bead-new [--dep id] [--priority low|normal|high]
             [--scope "glob,glob"] [--require-evidence] [--require-test-first] <title>
             claim <id> | release <id> | close <id> [--evidence|--test-evidence] | status <id> <state>
Specs        scout new|list|archive <slug> | lore "<title>" | lore review|stale
Scoping      scope check
Durability   checkpoint <scout> <step> | resume | replay
Registers    source | discrepancy | gap | authority | session-log | sessions
Status       sync | map | score | digest | handoff | tui
Quality      test | contract | eval | sweep | tdd | size | hooks
Adopt        bootstrap <repo> [--apply|--undo|--import-tasks|--import-gaps]
```

Full flags: [`docs/cli.md`](docs/cli.md).

</details>

<details>
<summary><b>Multiple agents</b></summary>

`./bin/fox mcp setup` writes MCP configs into `mcp/configs/` for Claude Code,
Cursor, Gemini CLI, OpenCode/Roo, Codex and Continue.dev. They all point at the
same stdio server, `mcp/fox-mcp.mjs`. `./bin/fox sync` regenerates the per-tool
copies of `AGENTS.md`.

</details>

<details>
<summary><b>Plan visually with Offidia</b></summary>

[Download the example](fox-project.html) using **Download raw file**.
In [Offidia](https://cr545l.github.io/offidia/#p/p-start), choose
**Import → From offidia…**. Open a task, follow its dependencies, schedule
a deadline and link the decision to an acceptance check.

```sh
./bin/fox notebook export ../planning.html
./bin/fox notebook review ../saved-copy.html
```

[Choose which details and docs to include](docs/notebook.md). The CLI
previews status and priority changes locally. Git keeps the approved state.
Use [guard plan and guard check](docs/workflow.md#review-one-staged-candidate)
to compare three sandbox results with an independent expectation before review.


**Open the plan from your README:** `./bin/fox plan` writes [`docs/plan/PLAN.md`](docs/plan/PLAN.md),
a roadmap, dependency graph and decision log that GitHub renders even in private repositories, plus
an interactive page and an Offidia download.
[FOX-Framework-Public](https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public) is the canonical source for framework updates. See [self-hosted runners and FoxForge Guard](docs/self-hosted-runner.md) for public CI, change review and the post-merge audit. New projects can start with the [FOX repository template](https://github.com/Sabiniano-Technology-Public/FOX-Org-Tamplate).

</details>

<details>
<summary><b>Documentation</b></summary>

| Page | Contents |
|---|---|
| [`docs/concepts.md`](docs/concepts.md) | Each file and command, and how they relate |
| [`docs/workflow.md`](docs/workflow.md) | The six steps, the gates, and collision handling |
| [`docs/anatomy.md`](docs/anatomy.md) | Every folder with real file samples |
| [`docs/cli.md`](docs/cli.md) | Every command and flag |
| [`docs/adopt.md`](docs/adopt.md) | Installing, importing, upgrading, undo |
| [`docs/REGISTER-SCHEMAS.md`](docs/REGISTER-SCHEMAS.md) | JSONL field definitions |
| [`docs/vocabulary.md`](docs/vocabulary.md) | Naming rules for new identifiers |

The status board is live at
`https://sabiniano-technology-public.github.io/FOX-Framework-Public/docs/`.
`./bin/fox sync` writes `docs/fox-state.json`, and the Pages workflow runs it
before every deploy, so the board matches the repository. `./bin/fox pages
on|off` only controls whether `sync` writes that snapshot on your machine.
Nothing in the work loop depends on it.

</details>

## License and credit

MIT. Use FOX in any project, commercial or closed, and change it freely. The
licence asks for one thing: keep the copyright line and a link to this
repository in your credits. [`NOTICE`](NOTICE) holds the block to paste.

## Author

Created and maintained by **Shiy Sabiniano**.

- Website: [sabiniano.tech](https://sabiniano.tech/)
- GitHub: [@xgrayfoxss21](https://github.com/xgrayfoxss21)
- X: [@ShiySabiniano](https://x.com/ShiySabiniano)
- LinkedIn: [shiy-sabiniano](https://www.linkedin.com/in/shiy-sabiniano)

## Status

Version 0.3.0. `MILESTONES.md` lists what is planned; `TRAILS.md` is generated
from the repository's own registers.

---

**Site:** https://sabiniano-technology-public.github.io/FOX-Framework-Public/
