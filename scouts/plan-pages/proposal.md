# Plan pages: open the roadmap from the README

## Why

Offidia is the visual board for FOX, but it can only import local files; it cannot open a notebook from a link. Teams want one link in the README that shows the roadmap, dependencies, progress and decisions, including in private repositories where GitHub Pages is unavailable.

## What changes

- New `./bin/fox plan [--check]` writes `docs/plan/PLAN.md` and `docs/plan/index.html` from the task register, MILESTONES.md, `lore/` and `docs/DECISIONS.md`, plus `docs/plan/offidia.html` (the default, numbered notebook export) for Offidia.
- `PLAN.md` uses Mermaid, which GitHub renders natively, so it works in private repositories with no Pages and no Actions.
- `index.html` is a self-contained page for GitHub Pages. No network requests, no external scripts.
- `fox sync` regenerates the plan when `plan.enabled` is true or `docs/plan/PLAN.md` exists.
- The bootstrap README block and the sync status strip link to the plan.
- Workflows can run on self-hosted runners through the `FOX_RUNS_ON` repository variable, falling back to GitHub-hosted runners.

## Privacy

Task titles, owners and milestone names appear only with `plan.details: true` in `fox.config.yaml`. The default shows numbered tasks, statuses and dependencies, matching the default notebook export. Decision headings come from files already committed to the repository.
