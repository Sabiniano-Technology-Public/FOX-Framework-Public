import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSandbox } from './helpers/sandbox.mjs';

makeSandbox();
const { gapAdd, gapResolve, gapList } = await import('../scripts/lib/risk.mjs');

test('gapAdd: defaults status to open and severity to medium', () => {
  const g = gapAdd({ gap: 'backup unproven' });
  assert.equal(g.status, 'open');
  assert.equal(g.severity, 'medium');
  assert.equal(g.id, 'G-001');
});

test('gapResolve: moves a gap to resolved with a note, leaves others open', () => {
  const a = gapAdd({ gap: 'a', severity: 'high' });
  const b = gapAdd({ gap: 'b', severity: 'low' });
  gapResolve(a.id, 'fixed via cron repair');
  const openIds = gapList({ status: 'open' }).map((g) => g.id);
  const resolved = gapList({ status: 'resolved' });
  assert.ok(openIds.includes(b.id), 'untouched gap stays open');
  assert.ok(!openIds.includes(a.id), 'resolved gap leaves the open list');
  assert.equal(resolved.length, 1);
  assert.equal(resolved[0].resolved_note, 'fixed via cron repair');
});

test('gapResolve: throws on an unknown id', () => {
  assert.throws(() => gapResolve('G-999', 'n/a'), /No such gap/);
});
