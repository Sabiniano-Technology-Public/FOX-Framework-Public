# Naming conventions

FOX names things in three registers, and each register has a layer it belongs to.
A word earns its place only if it names something you can open.

| Register | Where it may appear | Sounds like |
|---|---|---|
| **Fox & field** | the state layer: folders, files, CLI verbs, agent-facing prose | den, track, scout, bead, burrow, trails |
| **Forge & archive** | the things you build: modules, services, packages, release names | engine, foundry, crucible, codex, cartulary |
| **Signals & tradecraft** | operations: security, CI, telemetry, incident work | tradecraft, dead-drop, blackbox, spectre, garrison |

One register per layer. A fox word never becomes a product brand, and a forge word
never becomes a folder under `tracks/`. Mixing registers inside a single layer is
how a naming scheme turns into decoration: the words stop telling you what a thing
is and start telling you what mood the author was in.

The registers are also why the vocabulary is safe to publish. Every word below is
an ordinary English word, a Latin or Greek root, or a historical title. None of
them was invented by a game studio, and none of them needs a licence to use.

## Four tests before a name is used

1. **It resolves.** The word points at a path, a command, or a role. If you cannot
   name the file it describes, it is a tagline, not a name.
2. **It is older than the franchises.** Attested in a general dictionary, or a
   root that predates modern English. A word a studio coined is never in this
   table, at any register.
3. **It is not coined IP.** See [Words to avoid](#words-to-avoid). Trade dress is
   defended as hard as trademarks, and a two-word echo of a famous phrase is enough
   to attract a letter.
4. **It is clear in commerce.** Before a word becomes customer-facing, search
   [USPTO](https://tmsearch.uspto.gov/) in class 009 (software and hardware), 042
   (SaaS and cloud) and, if you sell a service, 045; add EUIPO if you sell in
   Europe. Then pair the word with a distinct modifier, because you own the
   compound, not the dictionary.

That last point is the one people skip. *Aegis*, *Bastion*, *Codex*, *Foundry*,
*Engine*, *Citadel* and *Oracle* are all public domain **and** all crowded with
software marks. They are excellent internal module names and poor unqualified
product names. This page marks that difference instead of pretending it away.

## Register 1 — fox & field

The state layer. These are the words the CLI, the folders and `AGENTS.md` use,
and each one is a real file or a real command today.

| Word | Names | Status |
|---|---|---|
| **den** | `THE_DEN.md` — the rules that rarely change | on disk |
| **track** | `tracks/<name>.md` — what the system does today | on disk |
| **scout** | `scouts/<slug>/` — a proposed change, before code moves | on disk |
| **bead** | `.beads/issues.jsonl` — one node in the task graph | on disk |
| **lore** | `lore/NNNN-<slug>.md` — a numbered decision record | on disk |
| **sprint** | `sprints/sprint-NN.md` — a timebox with token and USD budgets | on disk |
| **source** | `evidence/sources.jsonl` — a tiered provenance record | on first use |
| **gap** | `risk/gaps.jsonl` — a known exposure with an owner | on first use |
| **session** | `sessions/<agent>/<date>.md` — the redacted narrative | on disk |
| **trails** | `TRAILS.md` — the generated status strip; what the work left behind | on disk |
| **burrow** | `burrows/<repo>.md` — one file per repository FOX tracks | on disk |
| **fleet** | `fleet/workers` — the pool of agents available to the repo | on disk |
| **router** | `router/` — the deterministic model-tier chooser | on disk |
| **ledger** | `ledger/` — usage, pricing and distillation records | on disk |
| **memory** | `memory/graph.json` — the generated graph of the repo | on disk |
| **checkpoint** | `checkpoints/` — resumable state for a dropped session | on disk |
| **contract** | `contracts/` — a validated API boundary between repos | on disk |
| **eval** | `evals/golden-tasks.json` — tasks with known-good answers | on disk |
| **authority** | `authority/register.jsonl` — which repo is canonical for a subject | on first use |
| **kit** | a spawned child agent, or the session of one *(a fox's young)* | proposed |
| **earth** | the working tree on this machine, as opposed to the remote *(a fox's hole)* | proposed |
| **range** | the declared scope boundary of a scout *(a fox's home range)* | proposed |
| **mask** | a redaction rule applied to a session log *(a fox's face markings)* | proposed |
| **litter** | the beads born together inside one sprint | proposed |
| **hunt** | a bug investigation from report to fix, when the cause is not yet known | shipped |
| **pounce** | claiming a ready bead and starting at once, with minimal ceremony | shipped |
| **cache** | the packed context snapshot a session starts from, so context is gathered once | shipped |
| **council** | adversarial review of a contested decision: builder against red team | shipped |
| **migrate** | adopting or upgrading a repository, guided by `BOOTSTRAP.md` | shipped |

The five proposed words exist because the things they name already exist in the
code — a spawned agent, a checkout, a `--scope` list, `scripts/lib/redact.mjs`, a
sprint's bead set — and were being described in three sentences each. Naming them
is cheaper than explaining them.


Ten of the words above already ship as agent skills under `.agents/skills/fox-*` — `den`, `scout`, `lore`, `sprint`, `fleet`, `hunt`, `pounce`, `cache`, `council`, `migrate` — so an agent handed the word gets the procedure with it. Read those before inventing a second word for an action that already has one.
`on first use` means the folder ships with a README and a `.gitkeep`, and the
register file appears the first time you record something (`./bin/fox source add`,
`./bin/fox gap add`). The path in the command is the same path in this table.

## Register 2 — forge & archive

For modules, services and anything that has a build step. This is the register to
reach for when the thing is heavy, mechanical or archival rather than animal.

| Word | Fits a software role | Flag |
|---|---|---|
| **engine** | the scheduler or orchestrator core | crowded |
| **dynamo** | a long-running worker or generator | — |
| **foundry** | the build system, or the place artefacts are cast | crowded |
| **crucible** | the test or stress harness that melts the thing down | crowded |
| **anvil** | a local build machine or hardware node | crowded |
| **oracle** | a reference implementation used to judge output (a real testing term) | crowded |
| **codex** | generated reference material, in one volume | crowded |
| **lexicon** | the vocabulary itself — this page | — |
| **cartulary** | an append-only register of records (the `*.jsonl` files) | — |
| **atheneum** | the docs index: a room, not a pile | — |
| **scriptorium** | the authoring area where agents write | — |
| **folio** | one dated record, one page | — |
| **compendium** | documents collected into one artefact | — |
| **enchiridion** | the one-page quick reference you keep at hand | — |
| **aegis** | the guardrail layer | crowded |
| **warden** | a CI gate or permission boundary | crowded |
| **proctor** | the pre-commit hook that supervises the exam | crowded |
| **arbitrator** | what settles two conflicting sources (see `discrepancies.jsonl`) | — |
| **steward** | the role that owns a repository | — |
| **magister** | the maintainer role, as a title rather than a permission bit | — |
| **exarch** | the owner of one area, delegated | — |
| **conclave** | the forge word for what `fox-council` convenes: a review that assembles, rules and disperses | — |
| **curator** | the role that keeps the archive from rotting | — |
| **bastion** | a protected branch, or the one host you may enter through | crowded |
| **monolith** | the single-file or single-binary deployment | — |
| **reliquary** | where past outputs are kept and revered | — |
| **spire** | the dashboard you look at from a distance | — |
| **citadel** | the organisation-level boundary around several repos | crowded |

## Register 3 — signals & tradecraft

For operations: security, CI, telemetry and anything that has to stay quiet. Cold
War vocabulary is public domain and reads as competent rather than dramatic, which
is exactly what an ops surface needs.

| Word | Fits a software role | Flag |
|---|---|---|
| **tradecraft** | the conventions themselves — this page, `AGENTS.md` | — |
| **dead-drop** | `HANDOFF.md`: state left where the next agent will find it, no meeting | — |
| **handler** | the human supervising one or more agents | — |
| **infiltrator** | the bootstrap that enters an existing repo without rewriting it | — |
| **blackbox** | an opaque dependency, or a module with no test that proves it | — |
| **cipher** | hashing and encoding, as distinct from encryption | — |
| **covert** | a private branch that is not announced | — |
| **clandestine** | an undocumented path — flag it, do not admire it | — |
| **echelon** | a precedence tier, like `live_read > dated_result > …` | — |
| **ghost** | a dry-run or ephemeral runner that leaves nothing behind | — |
| **spectre** | a deprecated path that is still reachable | — |
| **SIGINT** | telemetry and logs, as a signal rather than a record | acronym |
| **arsenal** | the tool inventory, including the MCP configs | — |
| **bunker** | the isolated sandbox a test runs in | — |
| **chaff** | the noise and decoy data a test has to see through | — |
| **deterrent** | a rate limit or policy that discourages the wrong call | — |
| **exoskeleton** | the scaffolding wrapped around a repo at bootstrap | — |
| **garrison** | the CI runner pool | — |
| **hardpoint** | an extension point or plugin hook | — |
| **mainframe** | the legacy core, or the monorepo everything hangs off | — |
| **nanomachine** | a single-purpose script that does one small thing well | — |
| **silo** | a tenant or data partition that nothing crosses | — |
| **ouroboros** | a self-referential loop, including an agent that calls itself | codename |
| **chimera** | a hybrid system stitched from parts that were not designed together | codename |
| **gorgon** | a freeze or advisory lock | codename |
| **valkyrie** | test selection: what is allowed to survive the run | codename |
| **cerberus** | the gatekeeper hook at the door | codename |

Words flagged **crowded** are heavily registered in software: fine inside the
repo, needs a modifier and a search before it is a product. **Acronym** and
**codename** words are better as internal labels than as customer-facing names —
`SIGINT` is a real discipline and also a loaded reference, and mythological
codenames work best for agents and threat models, never for the product itself.

## Words to avoid

Not because a word is bad English, but because it is somebody's coined property.
The first list is Games Workshop's; the second is Konami's. Neither appears
anywhere in FOX, and neither should appear in a name you sell.

**Coined for a tabletop setting:** Servitor, Bolter, Astartes, Vox-caster,
Data-slate, Noosphere, Omnissiah, Tech-priest, Machine Spirit, Gellar Field,
Adeptus, Promethium, Melta, Laspistol, Thunderhawk.

**Coined for a stealth-action series:** Metal Gear, FOXHOUND, Outer Heaven,
Shadow Moses, Solid Snake, La-Li-Lu-Le-Lo, Big Boss, Revolver Ocelot, Major Zero,
The Phantom Pain, Sons of Liberty.

Two nuances worth stating plainly:

- **`codec`** is an ordinary technical word (coder–decoder) and is safe as
  vocabulary. It is not safe as a brand standing next to tactical-espionage
  imagery, because that is where the association becomes the trade dress.
- **FOX** is this project's own name and predates nothing; **FOXHOUND** is theirs.
  Never let one abbreviate into the other in copy, and never write "FOX Hound".

## Two-word forms

The pattern that survives a trademark search is *public-domain noun + distinct
modifier*, in that order, so the compound is what you own. Examples of the shape
rather than recommendations — clear any of them before you print it:

| Compound | Why it holds together |
|---|---|
| Vulpine Foundry | distinctive adjective + crowded noun; the pairing is the mark |
| Den Ledger | fox register + accounting register; names the actual artefact |
| Cartulary Works | archival noun + a workshop word, no franchise echo |
| Sigil & Ledger | two public-domain nouns, no product category implied |
| Quiet Bastion | crowded noun rescued by a modifier that changes the meaning |

Avoid three things when you assemble one: pluralising into a famous formation
("The Patriots"), borrowing a character name, and stacking two coined words so the
result sounds like a title from the setting you are gesturing at.

## Adding a word

1. Check it against the four tests above.
2. Put it in the register table for the layer it belongs to, with the path or role
   it names. A row without a path is a wish.
3. If it becomes a file or a command, update `REPO_MAP.md` and
   [concepts](concepts.md) in the same change — a name that only exists on this
   page is already stale.
4. If it becomes customer-facing, record the search (mark, class, date) in a
   `lore/` entry so the next person does not repeat it.
5. Words are not copyrightable; a dictionary's *definitions* are. Write your own
   one-line definition, as every row here does.
