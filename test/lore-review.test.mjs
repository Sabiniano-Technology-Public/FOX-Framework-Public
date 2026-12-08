import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { makeSandbox } from './helpers/sandbox.mjs';

const dir = makeSandbox();
const { loreNew } = await import('../scripts/native-engines.mjs');
const { reviewLore, listStaleLore } = await import('../scripts/lib/lore-review.mjs');

test('listStaleLore: a freshly-created, never-reviewed record counts as 0 days old, not stale at a 90-day window', () => {
  loreNew('Pure-Git architecture');
  const stale = listStaleLore({ maxDays: 90 });
  assert.equal(stale.length, 0);
});

test('listStaleLore: a record whose recorded Date is far in the past is flagged stale', () => {
  const file = loreNew('Old decision');
  // Backdate the record's Date: line directly, simulating a record from
  // long ago whose discipline (lore review) nobody has kept up with.
  const content = fs.readFileSync(file, 'utf8').replace(/\*\*Date:\*\* \d{4}-\d{2}-\d{2}/, '**Date:** 2020-01-01');
  fs.writeFileSync(file, content);
  const stale = listStaleLore({ maxDays: 90 });
  const match = stale.find((s) => s.path === file);
  assert.ok(match, 'backdated record should appear in the stale list');
  assert.ok(match.ageDays > 2000);
});

test('reviewLore: a recorded review resets the staleness clock', () => {
  const file = loreNew('Reviewed decision');
  const id = path.basename(file, '.md');
  const backdated = fs.readFileSync(file, 'utf8').replace(/\*\*Date:\*\* \d{4}-\d{2}-\d{2}/, '**Date:** 2020-01-01');
  fs.writeFileSync(file, backdated);
  assert.ok(listStaleLore({ maxDays: 90 }).some((s) => s.id === id));
  reviewLore(id, 'confirmed still accurate');
  assert.ok(!listStaleLore({ maxDays: 90 }).some((s) => s.id === id));
});

test('reviewLore: throws on an unknown lore id', () => {
  assert.throws(() => reviewLore('9999-does-not-exist'), /No such lore record/);
});
