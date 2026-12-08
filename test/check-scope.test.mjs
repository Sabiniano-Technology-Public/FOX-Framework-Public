import test from 'node:test';
import assert from 'node:assert/strict';
import { makeSandbox } from './helpers/sandbox.mjs';

makeSandbox();
const { beadsCreate, beadsClaim } = await import('../scripts/native-engines.mjs');
const { checkScope } = await import('../scripts/check-scope.mjs');

test('checkScope: ok when no scoped bead is claimed by this assignee', () => {
  const result = checkScope({ files: ['anything.md'], assignee: 'nobody-claimed-anything' });
  assert.equal(result.ok, true);
  assert.deepEqual(result.outOfScope, []);
});

test('checkScope: flags files outside the claimed bead\'s scope, passes files inside it', () => {
  const b = beadsCreate({ title: 'scoped work', scope: ['scripts/**'] });
  beadsClaim(b.id, 'alice');
  const inScope = checkScope({ files: ['scripts/lib/scope.mjs'], assignee: 'alice' });
  assert.equal(inScope.ok, true);

  const outOfScope = checkScope({ files: ['scripts/lib/scope.mjs', 'bin/fox'], assignee: 'alice' });
  assert.equal(outOfScope.ok, false);
  assert.deepEqual(outOfScope.outOfScope, ['bin/fox']);
});

test('checkScope: only considers in_progress beads claimed by the given assignee', () => {
  const b = beadsCreate({ title: 'someone else\'s scoped work', scope: ['docs/**'] });
  beadsClaim(b.id, 'bob');
  // alice's own claim is still scripts/** from the previous test; bob's
  // docs/** scope must NOT be applied to her — a scripts/ file stays fine
  // for alice even though it's outside bob's scope.
  const result = checkScope({ files: ['scripts/whatever.mjs'], assignee: 'alice' });
  assert.equal(result.ok, true);
  assert.ok(!result.scopedBeads.some((sb) => sb.id === b.id), "bob's bead shouldn't count toward alice's scope check");
});
