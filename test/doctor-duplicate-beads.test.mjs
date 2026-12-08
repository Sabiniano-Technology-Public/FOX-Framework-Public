// `.locks/` is gitignored and local-only — it can't stop two branches from
// each claiming the same bead. The real backstop is `fox doctor` catching a
// bead id that ends up duplicated in .beads/issues.jsonl after a bad merge
// resolution (kept both lines instead of resolving the conflict).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { findDuplicateBeadIds } = await import('../scripts/lib/duplicate-beads.mjs');

function sandboxFile(records) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fox-dup-beads-'));
  const file = path.join(dir, 'issues.jsonl');
  fs.writeFileSync(file, records.map((r) => JSON.stringify(r)).join('\n') + '\n');
  return file;
}

test('no duplicates when every bead id is unique', () => {
  const file = sandboxFile([{ id: 'bd-aaa', title: 'one' }, { id: 'bd-bbb', title: 'two' }]);
  assert.deepEqual(findDuplicateBeadIds(file), []);
});

test('flags a bead id that appears more than once (bad merge resolution)', () => {
  const file = sandboxFile([
    { id: 'bd-aaa', title: 'one', assignee: 'agent-A' },
    { id: 'bd-aaa', title: 'one (conflicting claim)', assignee: 'agent-B' },
  ]);
  assert.deepEqual(findDuplicateBeadIds(file), ['bd-aaa']);
});

test('missing file is not an error — just no duplicates', () => {
  assert.deepEqual(findDuplicateBeadIds('/nonexistent/issues.jsonl'), []);
});
