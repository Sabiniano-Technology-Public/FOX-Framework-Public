import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSandbox } from './helpers/sandbox.mjs';

makeSandbox();
const { authorityAdd, authorityList, authorityCheck } = await import('../scripts/lib/authority.mjs');

test('authorityAdd + authorityList: round-trips an entry', () => {
  authorityAdd({ subject: 'billing roadmap', canonical_repo: 'org/other', note: 'canonical' });
  const entries = authorityList();
  assert.equal(entries.length, 1);
  assert.equal(entries[0].canonical_repo, 'org/other');
});

test('authorityCheck: matches on substring either direction, case-insensitively', () => {
  authorityAdd({ subject: 'Skills product roadmap', canonical_repo: 'org/skills' });
  assert.equal(authorityCheck('skills product')?.canonical_repo, 'org/skills');
  assert.equal(authorityCheck('skills product roadmap for Q4')?.canonical_repo, 'org/skills');
});

test('authorityCheck: returns null when nothing matches', () => {
  assert.equal(authorityCheck('totally unrelated subject'), null);
});
