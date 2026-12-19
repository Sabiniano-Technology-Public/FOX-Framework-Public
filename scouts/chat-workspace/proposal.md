# Scout: chat-workspace

## Why
People without a repo (managers, clients, Copilot-only users) can't use FOX today. They need one
file they can open, edit, and take into any AI chat and back again.

## What
- `docs/workspace/fox-workspace.html`: one self-contained page, no network loads. Tabs for overview
  (current vs desired state), roadmap timeline, board, decisions, risks, questions, chat.
- Chat tab: modes (intake, plan, review, standup, check-in, handoff), personas, token saver
  (active items only, short answers), copy-prompt and open buttons for Claude, ChatGPT, Gemini and
  Microsoft 365 Copilot, and a FOX_PATCH paste-back with preview before applying.
- Onboarding questions, plain vs FOX labels, save in place (Chrome/Edge) or download.
- Sealed copies: AES-256-GCM with a PBKDF2 passphrase. Not XOR/Base64 "obfuscation", which anyone can undo.

## Later (separate beads)
- `fox workspace` to fill the page from the repo registers.
- `fox chat-pack` / `fox chat-import` for repo users.
- README buttons and `docs/chat.md`.
