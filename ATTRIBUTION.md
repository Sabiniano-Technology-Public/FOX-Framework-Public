# Attribution & Non-Affiliation

FOX (Focus Orchestration & eXecution) is an independent, MIT-licensed open-source
framework. It is **not affiliated with, endorsed by, or sponsored by** Anthropic,
OpenAI, Google, Microsoft/GitHub, or any of the upstream project maintainers
named below. All trademarks belong to their respective owners.

FOX's file schemas and workflow concepts are inspired by, and designed to stay
natively file-compatible with, the following open-source projects:

| Project | What FOX borrows | License | Link |
|---|---|---|---|
| **OpenSpec** (Fission-AI/OpenSpec) | `specs/` + `changes/` delta-spec layout, shown here as `scent/` | MIT | https://github.com/Fission-AI/OpenSpec |
| **GitHub Spec Kit** (github/spec-kit) | `constitution.md` global-rules pattern | MIT | https://github.com/github/spec-kit |
| **Beads** (gastownhall/beads) | Git-backed dependency-aware task graph (JSONL) | MIT | https://github.com/gastownhall/beads |
| **MADR** (Markdown Architectural Decision Records) | Numbered decision-record template | MIT | https://adr.github.io/madr/ |
| **AGENTS.md** | Universal cross-agent instruction file standard | — | https://agents.md |
| **Shields.io** | Dynamic status badges | CC0 | https://shields.io |

FOX re-implements compatible readers/writers for these file formats in plain
Node.js so a clone of this repository works without installing any of the
above CLIs. If you already have `openspec`, `specify`, `bd`, or `tmux`
installed, FOX will detect and use them automatically.

`scent/` is the one place this repository shows an upstream layout: two
symlinks, `changes -> ../scouts` and `specs -> ../tracks`. No FOX command reads
it, and no upstream project name is used as a folder name in FOX.

## Further inspiration — concepts only, no code reused

The following projects informed design decisions in FOX's governance layer
(evidence/risk/authority registers, acceptance-gated closure, task scoping,
decision staleness). **No source code or documentation text from these
projects was copied into FOX** — only the underlying concept was studied
(from public descriptions and README summaries) and reimplemented from
scratch in FOX's own zero-dependency Node.js style. They are credited here
for transparency and as a pointer to prior art, not because any code was
reused.

| Project | Concept that informed FOX | License | Link |
|---|---|---|---|
| **Superpowers** (obra/superpowers) | Mandatory Red-Green TDD gate before implementation | MIT | https://github.com/obra/superpowers |
| **Squelette** | Per-task file-path scoping; evidence required before closing an issue | — | (see awesome-spec-driven-development directory) |
| **haft** (m0n0x41d/haft) | Decision-record staleness / evidence decay | MIT | https://github.com/m0n0x41d/haft |
| **Aegis** (GanyuanRan/Aegis) | Baseline-first drift verification across long tasks | — | https://github.com/GanyuanRan/Aegis |
| **agent-harness-kit** (RolePlayingTech/agent-harness-kit) | Introspecting a repo's real build/test commands to generate agent config | MIT | https://github.com/RolePlayingTech/agent-harness-kit |
| **GSD** (open-gsd/gsd-pi) | Low-ceremony, context-rot-resistant execution loops | MIT | — |
| **Karpathy-style skill packs** | Naming explicit anti-patterns (scope creep, silent assumptions, bloated diffs) in agent rule files | — | — |

If you maintain one of these projects and want a correction to this table
(license, link, or attribution wording), please open an issue.
