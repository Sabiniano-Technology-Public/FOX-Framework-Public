import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesScope, findOutOfScopeFiles } from '../scripts/lib/scope.mjs';

test('matchesScope: empty scope means unrestricted', () => {
  assert.equal(matchesScope('anything/at/all.md', []), true);
  assert.equal(matchesScope('anything/at/all.md', undefined), true);
});

test('matchesScope: ** matches across directories, * does not cross /', () => {
  assert.equal(matchesScope('scripts/lib/scope.mjs', ['scripts/**']), true);
  assert.equal(matchesScope('bin/fox', ['scripts/**']), false);
  assert.equal(matchesScope('docs/index.html', ['docs/*.md']), false);
  assert.equal(matchesScope('docs/readme.md', ['docs/*.md']), true);
  assert.equal(matchesScope('docs/sub/readme.md', ['docs/*.md']), false);
});

test('matchesScope: leading ./ is normalized on both sides', () => {
  assert.equal(matchesScope('./scripts/lib/scope.mjs', ['scripts/**']), true);
  assert.equal(matchesScope('scripts/lib/scope.mjs', ['./scripts/**']), true);
});

test('findOutOfScopeFiles: no scoped beads claimed means nothing is enforced', () => {
  assert.deepEqual(findOutOfScopeFiles(['README.md', 'bin/fox'], []), []);
});

test('findOutOfScopeFiles: flags only files outside every claimed bead\'s scope', () => {
  const scopedBeads = [
    { id: 'bd-1', scope: ['scripts/**'] },
    { id: 'bd-2', scope: ['docs/*.md'] },
  ];
  const changed = ['scripts/lib/scope.mjs', 'docs/readme.md', 'bin/fox'];
  assert.deepEqual(findOutOfScopeFiles(changed, scopedBeads), ['bin/fox']);
});
