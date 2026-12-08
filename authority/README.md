# Cross-repo authority register

`register.jsonl` — explicit "who speaks for this subject" pointers across
repos, modeled on a real repo's README stating plainly that it does not
override another repo's canonical tracker or governance docs. FOX's
`burrows/` registry says which repos exist; this says which one is
authoritative for a given subject, so two repos never silently both claim
to be the source of truth.

Managed with `./bin/fox authority add|check` (no args: list all). See
`scripts/lib/authority.mjs`.
