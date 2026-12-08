# Security Policy

FOX has no server, no database, and no network listener by default — it is a
Git repository plus local CLI/MCP scripts. The main attack surfaces are:

1. **Leaked secrets in tracked files** (API keys, tokens, PATs) — guarded by
   `scripts/hooks/pre-push-guard.sh` and the `fox-ci.yml` secret scan.
2. **GitHub Pages exposing files marked private** — guarded by
   `pages.redact_burrow_paths` in `fox.config.yaml` and the pre-push guard.
3. **Supply-chain risk from imported community skills** — `./bin/fox skill
   install` fetches a single `SKILL.md` over HTTPS via built-in `fetch`; review
   it before enabling, since it is plain instructions read by your AI agent,
   not executed code.

## Reporting a vulnerability
This is currently a private, single-maintainer repository. Open a GitHub Issue
using the `03-lore-adr.yml` template tagged `security`, or contact the
maintainer directly. There is no bug bounty program.
