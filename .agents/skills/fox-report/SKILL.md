---
name: fox-report
description: Use when asked for a status report, an update report, what changed since a date, a weekly update, or a chat pack for a chat app.
---

# fox-report

## Steps
1. Run `./bin/fox report status`, or `./bin/fox report update --since YYYY-MM-DD` (default: 7 days ago).
   Add `--out reports/<date>-<kind>.md` to keep it.
2. Read the output. Add one line on what needs a decision and from whom. Don't invent progress: if the registers
   are out of date, say which tasks look stale instead.
3. For people who work in chat apps: `./bin/fox workspace` writes the workspace page, and `./bin/fox chat-pack`
   writes `CHAT_SYSTEM.md` and `KNOWLEDGE_SNAPSHOT.md` for a Claude Project, custom GPT, Gemini Gem or Copilot agent.
4. Changes that come back from chat: `./bin/fox chat-import <file>` to preview, then `--apply`.
