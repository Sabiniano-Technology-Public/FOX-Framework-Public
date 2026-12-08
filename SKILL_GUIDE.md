# Creating & Registering a Portable FOX Skill (60 seconds)

1. `./bin/fox new-skill <name>` — scaffolds `.agents/skills/fox-<name>/SKILL.md`
   and symlinks it into `.claude/skills/fox-<name>` so Claude Code picks it
   up immediately.
2. Fill in the `description` frontmatter field with a precise trigger
   condition — this is what decides when the skill fires.
3. Write the `## Steps` section as an ordered checklist an agent should
   follow once triggered.
4. Commit it. Any AI binding enabled in `fox.config.yaml#agents.enabled`
   sees the same skill — nothing to duplicate per-tool.

## Importing a community skill
```
./bin/fox skill install <owner>/<repo>/<skill-name>
```
Fetches `<skill-name>/SKILL.md` from that repo's `main` branch via built-in
`fetch` — no package manager involved. Review it before use; it's plain
instructions your AI agent reads, not executed code, but it still deserves a
read before you trust it.
