---
name: fox-canvas
description: Use when the person types "build a canvas", asks for the FOX workspace as an artifact, canvas, Copilot Page or app inside the chat, or wants a live board they can click in this AI app.
---

# fox-canvas

Build a live FOX workspace inside the person's AI app: a Claude artifact, a ChatGPT canvas (or HTML preview),
Gemini Canvas, or Microsoft 365 Copilot Pages.

## Steps
1. If there's no project yet, run fox-start first. Use the project state the person gave you, or the one in this chat.
2. Build one self-contained HTML file: inline CSS and JavaScript, no network requests, all user text rendered as
   text (never as HTML). Tabs:
   - **Overview**: goal, a readiness score with its parts, current and desired state.
   - **Roadmap**: milestones as bars across months.
   - **Tasks**: a board (To do, In progress, Blocked, Done) to add and move tasks, with a "done when" check.
   - **Decisions**, **Risks**, **Questions** (answer in place).
   - **Reports**: a status report as text with a Copy button.
   - **Bring back**: paste a FOX_PATCH and apply it.
3. Light and dark modes with readable form controls in both, a layout that works on a phone, an **Export** button that
   shows the whole state as JSON to copy, and the footer "Built with the FOX Framework" linking to
   https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.
4. Tell the person how to open and share it in this app:
   - **Claude**: it's an artifact; share it from the artifact's Share menu.
   - **ChatGPT**: open it in canvas (or the HTML preview) and share from the canvas toolbar.
   - **Gemini**: Canvas → Preview → Share. Anyone with a shared app link can see and edit its data.
   - **Microsoft 365 Copilot**: it opens in Copilot Pages; an admin may need to allow code previews.
5. To keep changes, Export the JSON and paste it into the FOX workspace page (Chat → Bring the answer back). The full
   page is at https://sabiniano-technology-public.github.io/FOX-Framework-Public/docs/workspace/fox-workspace.html.

## Never
- Put confidential client data into a canvas whose sharing settings the person hasn't checked.
