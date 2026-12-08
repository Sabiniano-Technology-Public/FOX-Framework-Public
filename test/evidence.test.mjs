import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSandbox } from './helpers/sandbox.mjs';

makeSandbox();
const { sourceAdd, sourceList, sourcePrecedence, discrepancyAdd, discrepancyResolve, discrepancyList } =
  await import('../scripts/lib/evidence.mjs');

test('sourceAdd: assigns sequential IDs and persists', () => {
  const a = sourceAdd({ label: 'a', kind: 'live_read' });
  const b = sourceAdd({ label: 'b', kind: 'design_conversation' });
  assert.equal(a.id, 'S-001');
  assert.equal(b.id, 'S-002');
  assert.equal(sourceList().length, 2);
});

test('sourceAdd: rejects an unknown precedence kind', () => {
  assert.throws(() => sourceAdd({ label: 'x', kind: 'vibes' }), /Unknown source kind/);
});

test('sourcePrecedence: live_read outranks design_conversation', () => {
  const a = sourceAdd({ label: 'live', kind: 'live_read' });
  const b = sourceAdd({ label: 'design', kind: 'design_conversation' });
  assert.equal(sourcePrecedence(a.id, b.id), a.id);
  assert.equal(sourcePrecedence(b.id, a.id), a.id);
});

test('sourcePrecedence: same tier returns null (no automatic winner)', () => {
  const a = sourceAdd({ label: 'a2', kind: 'audit_runbook' });
  const b = sourceAdd({ label: 'b2', kind: 'audit_runbook' });
  assert.equal(sourcePrecedence(a.id, b.id), null);
});

test('discrepancy lifecycle: open by default, resolve sets status + resolution', () => {
  const d = discrepancyAdd({ claim_a: 'x', claim_b: 'y', sources: ['S-001'] });
  assert.equal(d.status, 'open');
  assert.equal(discrepancyList({ status: 'open' }).length, 1);
  const resolved = discrepancyResolve(d.id, 'confirmed via live read');
  assert.equal(resolved.status, 'resolved');
  assert.equal(discrepancyList({ status: 'open' }).length, 0);
  assert.equal(discrepancyList({ status: 'resolved' }).length, 1);
});
