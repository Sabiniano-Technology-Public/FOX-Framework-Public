import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeSandbox } from './helpers/sandbox.mjs';

makeSandbox();
fs.mkdirSync('.beads', { recursive: true });
fs.writeFileSync(
  '.beads/issues.jsonl',
  [
    { id: 'bd-1', title: 'gated and closed', status: 'closed', require_test_first: true, test_evidence: 'node --test -> 3 passed' },
    { id: 'bd-2', title: 'gated, closed without evidence', status: 'closed', require_test_first: true, test_evidence: null },
    { id: 'bd-3', title: 'closed, not gated', status: 'closed', require_test_first: false, test_evidence: null },
    { id: 'bd-4', title: 'gated, still open', status: 'in_progress', require_test_first: true, test_evidence: null },
    { id: 'bd-5', title: 'gated, closed with "ok"', status: 'closed', require_test_first: true, test_evidence: 'ok' },
    { id: 'bd-6', title: 'gated, closed with "done"', status: 'closed', require_test_first: true, test_evidence: 'done' },
    { id: 'bd-7', title: 'gated, closed with --force', status: 'closed', require_test_first: true, test_evidence: '(closed with --force, no test result supplied)' },
  ]
    .map((record) => JSON.stringify(record))
    .join('\n') + '\n'
);

const { checkTdd } = await import('../scripts/check-tdd.mjs');
const { checkSize, resolveBase, summarize } = await import('../scripts/check-size.mjs');

test('checkTdd: a closed test-first task needs a command and a result', () => {
  const result = checkTdd();
  assert.equal(result.ok, false);
  assert.deepEqual(result.violations.map((v) => v.id), ['bd-2', 'bd-5', 'bd-6']);
  assert.equal(result.test_first_beads, 6);
  assert.equal(result.awaiting_test_evidence, 1);
});

test('checkTdd: a --force close is a warning, not a failure', () => {
  const forced = { id: 'bd-9', title: 'forced', status: 'closed', require_test_first: true, test_evidence: '(closed with --force, no test result supplied)' };
  const result = checkTdd({ beads: [forced] });
  assert.equal(result.ok, true);
  assert.deepEqual(result.violations, []);
  assert.deepEqual(result.warnings.map((w) => w.id), ['bd-9']);
});

test('summarize: counts files and added plus deleted lines, binary rows add none', () => {
  assert.deepEqual(summarize('12\t3\tsrc/a.mjs\n-\t-\tassets/logo.png\n'), { files: 2, lines: 15 });
});

test('summarize: generated files are not counted', () => {
  assert.deepEqual(summarize('400\t0\tdocs/fox-state.json\n5\t1\tsrc/a.mjs\n'), { files: 1, lines: 6 });
});

test('checkSize: over either limit fails, under both passes, a missing base skips', () => {
  const diff = Array.from({ length: 4 }, (_, i) => `10\t5\tsrc/${i}.mjs`).join('\n');
  assert.equal(checkSize({ base: 'HEAD~1', diff, maxFiles: 3, maxLines: 100 }).ok, false);
  assert.equal(checkSize({ base: 'HEAD~1', diff, maxFiles: 10, maxLines: 50 }).ok, false);
  assert.equal(checkSize({ base: 'HEAD~1', diff, maxFiles: 10, maxLines: 100 }).ok, true);
  assert.equal(checkSize({ base: '', diff }).skipped, undefined);
});

test('resolveBase: an all-zero base becomes the merge-base with the default branch', () => {
  const run = (args) => {
    if (args[0] === 'rev-parse') return args[3] === 'origin/main' ? 'ref-sha' : null;
    if (args[0] === 'merge-base') return 'merge-sha';
    if (args[0] === 'diff') return '10\t5\tsrc/a.mjs';
    return null;
  };
  assert.deepEqual(resolveBase({ base: '0000000', run }), { base: 'merge-sha', inferred_from: 'origin/main' });
  assert.deepEqual(resolveBase({ base: 'abc123', run }), { base: 'abc123' });
  assert.deepEqual(resolveBase({ base: '', run: () => null }), { base: null });
});

test('checkSize: a new branch is measured from its merge-base, not skipped', () => {
  const run = (args) => {
    if (args[0] === 'rev-parse') return args[3] === 'origin/main' ? 'ref-sha' : null;
    if (args[0] === 'merge-base') return 'merge-sha';
    if (args[0] === 'diff') return Array.from({ length: 6 }, () => '10\t5\tsrc/a.mjs').join('\n');
    return null;
  };
  const within = checkSize({ base: '0000000', maxFiles: 6, maxLines: 100, run });
  assert.equal(within.ok, true);
  assert.equal(within.skipped, undefined);
  assert.equal(within.base, 'merge-sha');
  assert.equal(within.files, 6);

  const over = checkSize({ base: '0000000', maxFiles: 5, maxLines: 100, run });
  assert.equal(over.ok, false);
});

test('checkSize: an unreachable base falls back to the merge-base', () => {
  const run = (args) => {
    if (args[0] === 'rev-parse') return args[3] === 'origin/main' ? 'ref-sha' : null;
    if (args[0] === 'merge-base') return 'merge-sha';
    if (args[0] === 'diff') {
      // The base the caller supplied is gone (force push); only the merge-base works.
      return args[2].startsWith('deadbeef') ? null : '10\t5\tsrc/a.mjs';
    }
    return null;
  };
  const result = checkSize({ base: 'deadbeef', maxFiles: 5, maxLines: 100, run });
  assert.equal(result.skipped, undefined);
  assert.equal(result.base, 'merge-sha');
  assert.equal(result.files, 1);
  assert.equal(result.ok, true);
});

test('checkSize: an unreachable base with no fallback skips', () => {
  const run = (args) => {
    if (args[0] === 'diff') return null;
    return null;
  };
  const result = checkSize({ base: 'deadbeef', maxFiles: 5, maxLines: 100, run });
  assert.equal(result.skipped, true);
});
