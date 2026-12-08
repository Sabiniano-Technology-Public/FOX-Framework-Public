import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { initRepo, enableModule, MODULE_NAMES, moduleList } from '../scripts/init.mjs';

function tmpRepo() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'fox-init-'));
}

const exists = (dir, rel) => fs.existsSync(path.join(dir, rel));

test('initRepo: minimal default creates only AGENTS.md, the task graph and HANDOFF.md', () => {
  const dir = tmpRepo();
  const result = initRepo({ target: dir, name: 'notes' });

  assert.deepEqual(result.created.sort(), ['.beads/issues.jsonl', 'AGENTS.md', 'HANDOFF.md']);
  assert.equal(exists(dir, 'THE_DEN.md'), false);
  assert.equal(exists(dir, 'fox.config.yaml'), false);
  for (const module of MODULE_NAMES) assert.equal(exists(dir, module), false, `${module}/ must be opt-in`);

  assert.match(fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8'), /\.\/bin\/fox ready/);
  assert.equal(fs.readFileSync(path.join(dir, '.beads/issues.jsonl'), 'utf8'), '');
});

test('initRepo: --full creates every module directory', () => {
  const dir = tmpRepo();
  const result = initRepo({ target: dir, full: true });

  assert.deepEqual(result.modules.sort(), [...MODULE_NAMES].sort());
  for (const module of MODULE_NAMES) {
    assert.ok(exists(dir, path.join(module, 'README.md')), `${module}/README.md missing`);
  }
});

test('initRepo: explicit modules only', () => {
  const dir = tmpRepo();
  initRepo({ target: dir, modules: ['lore', 'risk'] });

  assert.ok(exists(dir, 'lore/README.md'));
  assert.ok(exists(dir, 'risk/README.md'));
  for (const module of ['tracks', 'sprints', 'evidence', 'authority']) {
    assert.equal(exists(dir, module), false, `${module}/ should not exist`);
  }
});

test('initRepo: mirrors are opt-in and point at AGENTS.md', () => {
  const dir = tmpRepo();
  initRepo({ target: dir, mirrors: true });

  for (const rel of ['CLAUDE.md', 'GEMINI.md', 'QWEN.md', '.windsurfrules', '.junie/guidelines.md', '.github/copilot-instructions.md']) {
    assert.ok(exists(dir, rel), `${rel} missing`);
    assert.match(fs.readFileSync(path.join(dir, rel), 'utf8'), /AGENTS\.md/);
  }

  const plain = tmpRepo();
  initRepo({ target: plain });
  assert.equal(exists(plain, 'CLAUDE.md'), false);
});

test('initRepo: never overwrites an existing file or a module README', () => {
  const dir = tmpRepo();
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), '# my own manual\n');

  const first = initRepo({ target: dir, modules: ['lore'] });
  assert.ok(first.skipped.includes('AGENTS.md'));
  assert.equal(fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8'), '# my own manual\n');

  fs.writeFileSync(path.join(dir, 'lore/README.md'), '# edited\n');
  const second = initRepo({ target: dir, modules: ['lore'] });
  assert.ok(second.skipped.includes('lore/README.md'));
  assert.equal(fs.readFileSync(path.join(dir, 'lore/README.md'), 'utf8'), '# edited\n');
});

test('initRepo: --dry-run reports without writing', () => {
  const dir = tmpRepo();
  const result = initRepo({ target: dir, full: true, dryRun: true });

  assert.ok(result.created.includes('AGENTS.md'));
  assert.equal(fs.readdirSync(dir).length, 0);
});

test('initRepo: rejects an unknown module', () => {
  const dir = tmpRepo();
  assert.throws(() => initRepo({ target: dir, modules: ['nonsense'] }), /Unknown module "nonsense"/);
});

test('enableModule: adds one module later and is idempotent', () => {
  const dir = tmpRepo();
  initRepo({ target: dir });

  const first = enableModule({ target: dir, module: 'evidence' });
  assert.deepEqual(first.created, ['evidence/README.md']);
  assert.match(fs.readFileSync(path.join(dir, 'evidence/README.md'), 'utf8'), /sources\.jsonl/);

  const second = enableModule({ target: dir, module: 'evidence' });
  assert.deepEqual(second.created, []);
  assert.deepEqual(second.skipped, ['evidence/README.md']);
});

test('moduleList: documents every module', () => {
  const list = moduleList();
  assert.equal(list.length, MODULE_NAMES.length);
  for (const entry of list) assert.ok(entry.summary.length > 10);
});
