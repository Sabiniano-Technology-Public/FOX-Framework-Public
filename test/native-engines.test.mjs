import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSandbox } from './helpers/sandbox.mjs';

makeSandbox();
const engines = await import('../scripts/native-engines.mjs');

test('beadsCreate: defaults to status open, assignee null, optional fields null/empty', () => {
  const b = engines.beadsCreate({ title: 'Plain task' });
  assert.equal(b.status, 'open');
  assert.equal(b.assignee, null);
  assert.equal(b.phase, null);
  assert.deepEqual(b.scope, []);
  assert.equal(b.acceptance_evidence_required, false);
  assert.equal(b.require_test_first, false);
});

test('beadsReady: only unblocked (deps all closed) open beads are ready', () => {
  const dep = engines.beadsCreate({ title: 'dependency' });
  const blocked = engines.beadsCreate({ title: 'blocked', deps: [dep.id] });
  const readyIds = engines.beadsReady().map((b) => b.id);
  assert.ok(readyIds.includes(dep.id));
  assert.ok(!readyIds.includes(blocked.id));
  engines.beadsClose(dep.id);
  const readyAfter = engines.beadsReady().map((b) => b.id);
  assert.ok(readyAfter.includes(blocked.id));
});

test('beadsClaim / beadsRelease: round-trip status and assignee', () => {
  const b = engines.beadsCreate({ title: 'claimable' });
  const claimed = engines.beadsClaim(b.id, 'alice');
  assert.equal(claimed.status, 'in_progress');
  assert.equal(claimed.assignee, 'alice');
  const released = engines.beadsRelease(b.id);
  assert.equal(released.status, 'open');
  assert.equal(released.assignee, null);
});

test('beadsClose: acceptance-evidence gate blocks a say-so close, evidence unblocks it', () => {
  const b = engines.beadsCreate({ title: 'gated', acceptance_evidence_required: true });
  assert.throws(() => engines.beadsClose(b.id), /requires acceptance evidence/);
  const closed = engines.beadsClose(b.id, { evidence: 'https://proof' });
  assert.equal(closed.status, 'closed');
  assert.equal(closed.acceptance_evidence, 'https://proof');
});

test('beadsClose: --force closes a gated bead and records that it was forced', () => {
  const b = engines.beadsCreate({ title: 'forced', acceptance_evidence_required: true });
  const closed = engines.beadsClose(b.id, { force: true });
  assert.equal(closed.status, 'closed');
  assert.match(closed.acceptance_evidence, /force/);
});

test('beadsClose: require_test_first gate is independent of the evidence gate', () => {
  const b = engines.beadsCreate({ title: 'tdd-gated', require_test_first: true });
  assert.throws(() => engines.beadsClose(b.id), /requires a recorded test result/);
  const closed = engines.beadsClose(b.id, { testEvidence: 'npm test -> 5 passed' });
  assert.equal(closed.test_evidence, 'npm test -> 5 passed');
});

test('beadsClose: placeholders are not a test result', () => {
  const b = engines.beadsCreate({ title: 'tdd-placeholder', require_test_first: true });
  for (const value of ['ok', 'done', 'passed', 'npm test', '-> 5 passed']) {
    assert.throws(() => engines.beadsClose(b.id, { testEvidence: value }), /names no command and no result/);
  }
  assert.equal(engines.beadsClose(b.id, { testEvidence: 'node --test -> 14 passed' }).status, 'closed');
});

test('beadsClose: both gates must be satisfied independently when both are set', () => {
  const b = engines.beadsCreate({ title: 'double-gated', acceptance_evidence_required: true, require_test_first: true });
  assert.throws(() => engines.beadsClose(b.id, { evidence: 'proof' }), /requires a recorded test result/);
  const closed = engines.beadsClose(b.id, { evidence: 'proof', testEvidence: 'test -> ok' });
  assert.equal(closed.status, 'closed');
});

test('beadsSetStatus: accepts the richer taxonomy, rejects unknown values', () => {
  const b = engines.beadsCreate({ title: 'status test' });
  const updated = engines.beadsSetStatus(b.id, 'blocked');
  assert.equal(updated.status, 'blocked');
  assert.throws(() => engines.beadsSetStatus(b.id, 'not-a-real-status'), /Unknown status/);
});

test('scoutNew / scoutList / scoutArchive: round-trip lifecycle', () => {
  engines.scoutNew('add-widget');
  assert.ok(engines.scoutList().includes('add-widget'));
  engines.scoutArchive('add-widget');
  assert.ok(!engines.scoutList().includes('add-widget'));
});

test('loreNew: numbers records sequentially from 0001', () => {
  const file = engines.loreNew('First decision');
  assert.match(file, /0001-first-decision\.md$/);
});
