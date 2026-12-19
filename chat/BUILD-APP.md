# Build FOX as a live, shareable app in your AI

Each prompt below makes your AI build a clickable FOX workspace inside its own app: a Claude artifact, a ChatGPT
canvas, a Gemini Canvas app or a Microsoft 365 Copilot Page. Copy the one for your app, paste it into a new chat, and
answer its questions. Paste your FOX state JSON or a FOX_PATCH instead if you already have a project.

To keep the work, use the app's **Export** button and paste the JSON into the
[FOX workspace page](https://sabiniano-technology-public.github.io/FOX-Framework-Public/docs/workspace/fox-workspace.html) (Chat → Bring the answer back), or into a new chat.

## Claude: Claude artifacts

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

## ChatGPT: ChatGPT canvas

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

## Gemini: Gemini Canvas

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

## Microsoft 365 Copilot: Copilot Pages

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

## Notes on sharing

- Check what a shared link allows before you share: some apps let anyone with the link edit the app's data.
- Don't put confidential client data in an app your organisation hasn't approved. Type `check before sharing` first.
