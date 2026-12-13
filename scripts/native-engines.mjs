// Native, zero-dependency engines that read/write the file formats FOX
// stays compatible with: Beads task graphs, OpenSpec deltas, the Spec Kit
// constitution, and MADR decision records.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { p, readJSONL, writeJSONL, appendJSONL, nowISO, ensureDir } from './lib/paths.mjs';
import { isTestEvidence, TEST_EVIDENCE_SHAPE } from './lib/test-evidence.mjs';

const BEADS_PATH = p('.beads/issues.jsonl');

// Written when a test-first bead is closed with --force: a recorded exception,
// not a result. `fox tdd` reports it as a warning, never as a CI failure.
export const FORCED_TEST_EVIDENCE = '(closed with --force, no test result supplied)';

// ───────────────────────────── Beads (task graph) ─────────────────────────
export function beadsList() {
  return readJSONL(BEADS_PATH);
}

// Status taxonomy is intentionally richer than a 3-state graph: the
// ts365-one-pilot gap analysis showed real governance work needs more than
// open/in_progress/closed. These statuses are additive — 'open' and
// 'in_progress' and 'closed' keep working exactly as before.
export const BEAD_STATUSES = [
  'planned',
  'ready',
  'open',
  'in_progress',
  'blocked',
  'in_review',
  'closed',
  'hold',
];

export function beadsCreate({
  title,
  description = '',
  deps = [],
  scout = null,
  priority = 'normal',
  // Phase/Milestone/Slice hierarchy (e.g. PL-M01 / PL-S012), modeled on
  // ts365-one-pilot's platform/BUILD-TRACKER.md. All optional — a bead with
  // none of these behaves exactly as before.
  phase = null,
  milestone = null,
  slice = null,
  owner = null,
  // Acceptance-evidence gate: closing a bead created with this set requires
  // evidence to be supplied (see beadsClose).
  acceptance_evidence_required = false,
  // Red-Green TDD gate (inspired by obra/superpowers — concept only, no
  // code reused, see ATTRIBUTION.md): a bead created with this set cannot
  // close without a recorded test result.
  require_test_first = false,
  // Path scoping (inspired by Squelette — concept only, see ATTRIBUTION.md):
  // glob patterns this bead's work is allowed to touch. Enforced by
  // scripts/lib/scope.mjs + scripts/check-scope.mjs, not by beadsCreate
  // itself — an empty scope means "no restriction," same as today.
  scope = [],
}) {
  const issues = beadsList();
  const id = `bd-${crypto.randomBytes(3).toString('hex')}`;
  const record = {
    id,
    title,
    description,
    status: 'open',
    deps,
    scout,
    priority,
    assignee: null,
    phase,
    milestone,
    slice,
    owner,
    acceptance_evidence_required,
    acceptance_evidence: null,
    require_test_first,
    test_evidence: null,
    scope,
    created: nowISO(),
    updated: nowISO(),
  };
  issues.push(record);
  writeJSONL(BEADS_PATH, issues);
  return record;
}

export function beadsReady() {
  const issues = beadsList();
  const byId = Object.fromEntries(issues.map((i) => [i.id, i]));
  return issues.filter((i) => {
    if (i.status !== 'open') return false;
    return i.deps.every((depId) => byId[depId] && byId[depId].status === 'closed');
  });
}

export function beadsClaim(id, assignee = 'unassigned') {
  const issues = beadsList();
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error(`No such bead: ${id}`);
  issue.status = 'in_progress';
  issue.assignee = assignee;
  issue.updated = nowISO();
  writeJSONL(BEADS_PATH, issues);
  return issue;
}

export function beadsRelease(id) {
  const issues = beadsList();
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error(`No such bead: ${id}`);
  issue.status = 'open';
  issue.assignee = null;
  issue.updated = nowISO();
  writeJSONL(BEADS_PATH, issues);
  return issue;
}

export function beadsClose(id, { evidence = null, testEvidence = null, force = false } = {}) {
  const issues = beadsList();
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error(`No such bead: ${id}`);
  // Acceptance-evidence-gated closure: a bead flagged on creation cannot be
  // closed on say-so alone — it needs a link/path/note proving the work, the
  // same discipline as ts365-one-pilot's "Acceptance evidence / dependency"
  // column. --force (or force:true) is an explicit, logged escape hatch.
  if (issue.acceptance_evidence_required && !evidence && !force) {
    throw new Error(
      `Bead ${id} requires acceptance evidence to close (fox close ${id} --evidence "<link-or-note>", or --force to override).`
    );
  }
  // Red-Green TDD gate: a bead created with --require-test-first needs a
  // recorded test result (command + outcome, e.g. "npm test -> 14 passed")
  // before it can close. Concept from Superpowers — see ATTRIBUTION.md.
  if (issue.require_test_first && !testEvidence && !force) {
    throw new Error(
      `Bead ${id} requires a recorded test result to close (fox close ${id} --test-evidence "<command -> result>", or --force to override).`
    );
  }
  if (testEvidence && !isTestEvidence(testEvidence)) {
    throw new Error(
      `Bead ${id}: test evidence must be ${TEST_EVIDENCE_SHAPE}; "${testEvidence}" names no command and no result.`
    );
  }
  issue.status = 'closed';
  if (evidence) issue.acceptance_evidence = evidence;
  if (force && !evidence && issue.acceptance_evidence_required) {
    issue.acceptance_evidence = '(closed with --force, no evidence supplied)';
  }
  if (testEvidence) issue.test_evidence = testEvidence;
  if (force && !testEvidence && issue.require_test_first) {
    issue.test_evidence = FORCED_TEST_EVIDENCE;
  }
  issue.updated = nowISO();
  writeJSONL(BEADS_PATH, issues);
  return issue;
}

export function beadsSetStatus(id, status) {
  if (!BEAD_STATUSES.includes(status)) {
    throw new Error(`Unknown status "${status}". Valid: ${BEAD_STATUSES.join(', ')}`);
  }
  const issues = beadsList();
  const issue = issues.find((i) => i.id === id);
  if (!issue) throw new Error(`No such bead: ${id}`);
  issue.status = status;
  issue.updated = nowISO();
  writeJSONL(BEADS_PATH, issues);
  return issue;
}

// ───────────────────────────── OpenSpec (tracks / scouts) ─────────────────
export function scoutNew(slug) {
  const dir = p('scouts', slug);
  ensureDir(p('scouts', slug, '.keep'));
  const proposal = p('scouts', slug, 'proposal.md');
  const design = p('scouts', slug, 'design.md');
  const tasks = p('scouts', slug, 'tasks.md');
  if (!fs.existsSync(proposal)) {
    fs.writeFileSync(
      proposal,
      `# Scout: ${slug}\n\n- **Status:** proposed\n- **Opened:** ${nowISO()}\n\n## Why\n\n_What problem does this solve?_\n\n## What changes\n\n_ADDED / MODIFIED / REMOVED relative to \`tracks/\`._\n`
    );
  }
  if (!fs.existsSync(design)) {
    fs.writeFileSync(design, `# Design: ${slug}\n\n_Technical approach._\n`);
  }
  if (!fs.existsSync(tasks)) {
    fs.writeFileSync(tasks, `# Tasks: ${slug}\n\n- [ ] Define scope\n- [ ] Implement\n- [ ] Verify\n`);
  }
  return dir;
}

// When scouts/ is linked into an existing openspec/changes/ layout (see
// bootstrap.mjs), that directory holds its own "archive" subfolder per the
// OpenSpec convention — that's completed work, not an open scout, so it must
// never be counted as one or the open-scout check becomes unwinnable by
// construction for any OpenSpec repo with real archived changes.
const SCOUT_LIST_EXCLUDE = new Set(['archive']);

export function scoutList() {
  const base = p('scouts');
  if (!fs.existsSync(base)) return [];
  return fs
    .readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !SCOUT_LIST_EXCLUDE.has(d.name))
    .map((d) => d.name);
}

export function scoutArchive(slug) {
  const src = p('scouts', slug);
  // Archive *inside* whatever scouts/ actually is: a plain directory in a
  // FOX-native repo, or (via bootstrap's OpenSpec link) openspec/changes —
  // in which case this lands at openspec/changes/archive/<slug>, exactly
  // where OpenSpec itself expects archived changes to live.
  const dest = p('scouts', 'archive', slug);
  if (!fs.existsSync(src)) throw new Error(`No such scout: ${slug}`);
  ensureDir(p('scouts', 'archive', slug, '.keep'));
  fs.cpSync(src, dest, { recursive: true });
  fs.rmSync(src, { recursive: true, force: true });
  return dest;
}

// ───────────────────────────── Constitution (THE_DEN.md) ─────────────────
export function syncConstitution() {
  const canonical = p('.specify/memory/constitution.md');
  const den = p('THE_DEN.md');
  if (fs.existsSync(canonical)) {
    fs.copyFileSync(canonical, den);
  } else if (fs.existsSync(den)) {
    ensureDir(canonical);
    fs.copyFileSync(den, canonical);
  }
}

// ───────────────────────────── Lore (MADR decision records) ───────────────
export function loreNew(title) {
  const base = p('lore');
  const existing = fs.existsSync(base)
    ? fs.readdirSync(base).filter((f) => /^\d{4}-/.test(f))
    : [];
  const next = String(existing.length + 1).padStart(4, '0');
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const file = p('lore', `${next}-${slug}.md`);
  ensureDir(file);
  fs.writeFileSync(
    file,
    `# ${next}. ${title}\n\n- **Status:** proposed\n- **Date:** ${nowISO().slice(0, 10)}\n\n## Context\n\n## Decision\n\n## Consequences\n`
  );
  return file;
}
