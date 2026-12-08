# Naming

FOX keeps its existing identifiers — `scout`, `bead`, `lore`, `THE_DEN.md` — so
paths, commands and existing repositories keep working. This page is the set of
rules for anything new, and the plain term for every current name.

## Rules for new identifiers

1. **A name is a path or a command.** If it does not resolve to a file the CLI
   reads or writes, it is a label, not an identifier.
2. **Use an ordinary English word or a standard term.** Do not coin a word, and
   do not borrow one from a game, film or book — including a compound that
   echoes a well-known phrase.
3. **One concept, one word.** If a path already has a name, reuse it instead of
   adding a synonym.
4. **Paths** are lowercase, hyphenated, and plural for collections
   (`scouts/`, `sprints/`), singular for one record (`lore/0001-…md`).
5. **Commands and flags** are imperative verbs and lowercase nouns:
   `scout new`, `bead-new`, `--require-evidence`.
6. **Before a name becomes customer-facing**, search the trademark register for
   the class you would sell in. Common software words (Aegis, Bastion, Codex,
   Foundry, Oracle, Citadel) are fine inside a repository and weak as an
   unqualified product name.
7. **A renamed path needs a migration note** in `docs/adopt.md` and a `lore/`
   record explaining why the break was worth it.

## Current names

| Identifier | Plain term |
|---|---|
| `THE_DEN.md` | repository rules |
| `AGENTS.md` | agent manual |
| `tracks/` | current-state specs |
| `scouts/` | change proposals |
| `.beads/issues.jsonl` | task list |
| `lore/` | decision records (ADRs) |
| `sprints/` | timeboxed scope and budget |
| `evidence/sources.jsonl` | provenance register |
| `evidence/discrepancies.jsonl` | conflict register |
| `risk/gaps.jsonl` | risk register |
| `authority/register.jsonl` | repository-ownership register |
| `sessions/` | work logs |
| `TRAILS.md` | generated status |
| `HANDOFF.md` | generated session state |
| `burrows/` | one file per related repository |
| `fleet/` | worker-agent records |
| `ledger/` | usage and cost records |
| `router/` | model-tier selection |
| `checkpoints/` | recorded step state |
| `contracts/` | validated interfaces between repositories |
| `evals/` | golden tasks with known-good results |

Skills under `.agents/skills/fox-*` reuse the same words (`scout`, `lore`,
`sprint`, `fleet`, `hunt`, `pounce`, `cache`, `council`, `migrate`, `den`), so an
agent given the word gets the procedure with it. Read those before inventing a
second word for an action that already has one.

## Adding a word

1. Check it against the rules above.
2. Add it to the table in the same change that introduces the path or command.
3. If it becomes a file the CLI reads, update [anatomy](anatomy.md),
   [concepts](concepts.md) and `REPO_MAP.md`.
4. If it is customer-facing, record the trademark search (mark, class, date) in
   a `lore/` entry.
