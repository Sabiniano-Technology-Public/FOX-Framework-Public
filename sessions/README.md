# Per-agent session logs

One Markdown file per agent per day (`sessions/<agent>/<YYYY-MM-DD>.md`),
modeled on a real repo's per-agent narrative session logs. This is a dated,
readable journal of what an agent actually did and why — distinct from the
auto-generated `HANDOFF.md`, which is a snapshot of current state, not a
history.

Every entry is scrubbed for secret-shaped strings (API keys, private key
blocks, `password=`-style assignments) before it is written — see
`scripts/lib/redact.mjs`. Real credentials never belong here; reference a
secrets manager instead.

Managed with `./bin/fox session-log --agent <name> [--scout <slug>] <summary> [--todo <item>;<item>]`
and `./bin/fox sessions [agent]`. See `scripts/log-session.mjs`.
