---
name: fox-share-check
description: Use when the person types "check before sharing", is about to send the workspace page, a report or a summary to someone, or asks what is safe to share.
---

# fox-share-check

Get a shared copy down to what the receiver needs, and nothing they shouldn't see. Work through the loop one
round at a time; don't skip to the patch.

## Question loop
1. **Who and why.** Ask: Who is it going to (teammate, manager, client, vendor, public)? What do they need to do
   with it?
2. **Off-limits.** Ask what must not leave. Offer these as options: client or company names, prices and budgets,
   personal data (names, emails, phone numbers), credentials or internal links, internal disagreements or opinions
   about people, unreleased plans.
3. **Go through the project.** For every item that could clash with the answers, list it by id with one of:
   - **keep**: fine as is;
   - **reword**: give the new wording (for example a client name becomes "the client");
   - **private**: leave it out of the shared copy.
   Refer to items by id. Never repeat a credential or personal detail in your answer.
4. **Sections.** Suggest which sections to leave out entirely (for a client: usually risks, team rhythm and the
   activity log).
5. **Confirm.** Ask the person to confirm or change your proposals. Only then return a FOX_PATCH with the
   rewordings in the usual upserts, `share_private` for the ids to leave out, and `share_public` for any to include
   again.
6. **Finish.** Tell them: paste the patch into the page, open Team → *Prepare to share*, untick the sections you
   suggested, check the scan line says nothing looks sensitive, then *Download copy to send*.

## Never
- Say a copy is safe to share. Say what you checked and what the person should still look at.
- Suggest hiding information a receiver is entitled to (for example a client's own project risks they've asked about)
  without saying so.
