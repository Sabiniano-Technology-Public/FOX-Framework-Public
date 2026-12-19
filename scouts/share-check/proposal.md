# Scout: share-check

## Why
The workspace page is the one thing people pass around. It should carry only what the receiver needs, and people
should be able to review that with their own AI before anything leaves.

## What
- **Team → Prepare to share:** pick sections, keep single items private, hide owners' names; your name, team list,
  private list and activity log never travel. Dependencies on private tasks are dropped from the shared copy.
- **Sensitive scan** of the shared copy's text: email addresses, phone numbers, money amounts, keys or tokens,
  passwords and IP addresses. It says what it found and where; it never claims a copy is safe.
- **Check before sharing** chat mode and the `fox-share-check` skill: a question loop (who and why, what must not
  leave, keep/reword/private per item by id, confirm) that ends in a FOX_PATCH with `share_private`/`share_public`.
- **Improve how we work** mode and the `fox-improve` skill: a short retro that becomes skills or rules.
- **Acceptance checks** on tasks ("Done when…"), a **readiness score** with its four parts shown, decision
  **sources**, and **branding** from a repo's `whitelabel` settings (name, colours, powered-by links).
