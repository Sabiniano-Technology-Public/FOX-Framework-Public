# Plan work in Offidia

> **Want a link in the README?** Offidia imports local files only; it cannot open a notebook from a
> URL. Run `./bin/fox plan` to publish `docs/plan/PLAN.md` (renders on GitHub) and an interactive
> `docs/plan/index.html`, each with an `offidia.html` download and these import steps.

Start with the [fictional project](../fox-project.html). Download the raw file.
In [Offidia](https://cr545l.github.io/offidia/#p/p-start), enter edit mode,
choose **Import → From offidia…** and select the file. Select **Project desk**
with its children. The file holds the document, so opening it directly shows
instructions. Use a separate, trusted local copy of the editor for private work.

## One board, three views

- **Board** groups the same tasks by status. Open a card for its acceptance
  checklist and handoff. Follow **Depends on** to the work that must finish first.
- **Plan** shows the task references, priority, owner, deadline, milestone
  and links in both directions. Assign dates here.
- **Deadlines** puts dated cards on a calendar. Moving a card changes the
  notebook. Git remains authoritative for claims and completed work.

Use **Milestones** for outcomes and owners, **Documentation** for current
behaviour and proposals, and **Decision log** to record why a choice changed.
Duplicate the **Review checklist** for each candidate. Link the card with
`@` and retain the last confirmed step if the next check fails.

The sample matches the four tasks in the [Org Template](https://github.com/Sabiniano-Technology-Public/FOX-Org-Tamplate).
To compare edits, use the checkout that produced the file. The framework
itself has a different task list.

## Bring your own task list

Run these commands in the repository that contains your installed FOX CLI.
Each export creates a new file. Pick **one** export for each working notebook.

```sh
./bin/fox notebook export ../planning.html
./bin/fox notebook export ../team.html --details --doc MILESTONES.md
./bin/fox notebook review ../saved-copy.html
```

1. The default export uses numbered cards. It includes statuses, priorities,
   dependency links and a task register fingerprint. It omits source names,
   task titles, IDs, free text, paths, credentials and evidence contents.
   Even a project structure can be sensitive. Review before sharing.
2. **--details** adds titles, task IDs, assignees or owners and milestones
   or phases. **--doc** adds one explicitly approved Markdown file as text
   with simple headings, lists and tables. Choose up to eight files, each at
   most 128 KiB, from README.md, MILESTONES.md, tracks/, docs/, scouts/,
   sprints/ or lore/. Detailed exports must stay outside this checkout.
   Check every source first. Pattern scrubbing cannot guarantee privacy.
3. Import once into a fresh local notebook. Save the edited notebook as an
   HTML copy, then run **review** against it. FOX reads only the document
   block. It previews status and priority differences by task number and
   shows any unmet dependencies in Git. It never executes notebook HTML.
   A review with no differences means those two fields agree.
4. Validate the proposal against current evidence. Use the normal FOX
   workflow for approved changes. Keep new tasks and documentation edits as
   drafts until you transfer them to Git for review. Owner, date, title,
   milestone and page edits stay in the notebook. Archive your working copy
   before starting a new snapshot. Importing again adds a second board.

A stale task fingerprint, broken dependencies, duplicate or missing cards,
new cards, or an ambiguous board puts the preview on hold. Preserve the notes
and reconcile by hand. Numbered cards follow the task register order at
export. A fingerprint detects changes and cannot authenticate an editor.
Keep the original task references and hidden snapshot fields intact.

FOX accepts 1–1,000 tasks in a register up to 4 MiB and a saved notebook
up to 24 MiB. Use a dedicated notebook without large attachments. No new
runtime package or network call is required. The external editor has its
own settings for updates, cloud connections and AI. Avoid connecting these
to sensitive material.

[Offidia](https://github.com/cr545l/offidia) by cr545l defines the
`offidia/notes` v1 document format. This repository contains a data-only
example and an independent exporter. The editor remains a separate project.
