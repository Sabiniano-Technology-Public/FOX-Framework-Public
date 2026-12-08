import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { makeSandbox } from './helpers/sandbox.mjs';

const dir = makeSandbox();
const { detectCommands, writeCommandsDoc } = await import('../scripts/introspect-repo.mjs');

test('detectCommands: empty repo with no bin/fox yields no commands', () => {
  assert.deepEqual(detectCommands(), {});
});

test('detectCommands: picks up package.json scripts', () => {
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ scripts: { test: 'vitest', build: 'tsc' } }));
  const cmds = detectCommands();
  assert.equal(cmds.test, 'npm run test');
  assert.equal(cmds.build, 'npm run build');
  fs.rmSync(path.join(dir, 'package.json'));
});

test('detectCommands: picks up Makefile targets', () => {
  fs.writeFileSync(path.join(dir, 'Makefile'), 'build:\n\techo build\ntest:\n\techo test\n');
  const cmds = detectCommands();
  assert.equal(cmds.build, 'make build');
  assert.equal(cmds.test, 'make test');
  fs.rmSync(path.join(dir, 'Makefile'));
});

test('detectCommands: picks up pyproject.toml tooling', () => {
  fs.writeFileSync(path.join(dir, 'pyproject.toml'), '[tool.pytest.ini_options]\n[tool.ruff]\n');
  const cmds = detectCommands();
  assert.equal(cmds.test, 'pytest');
  assert.equal(cmds.lint, 'ruff check .');
  fs.rmSync(path.join(dir, 'pyproject.toml'));
});

test('detectCommands: a FOX-governed repo always gets FOX governance commands, without overwriting project ones', () => {
  fs.mkdirSync(path.join(dir, 'bin'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'bin', 'fox'), '#!/usr/bin/env node\n');
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ scripts: { test: 'vitest' } }));
  const cmds = detectCommands();
  assert.equal(cmds.test, 'npm run test', 'project test command must win over FOX default');
  assert.equal(cmds.fox_test, './bin/fox test');
  assert.equal(cmds.fox_doctor, './bin/fox doctor');
  fs.rmSync(path.join(dir, 'package.json'));
});

test('writeCommandsDoc: writes a non-empty COMMANDS.md in a FOX-governed repo with no package.json', () => {
  const { commands } = writeCommandsDoc();
  const content = fs.readFileSync(path.join(dir, 'COMMANDS.md'), 'utf8');
  assert.ok(Object.keys(commands).length > 0);
  assert.ok(content.includes('./bin/fox test'));
  assert.ok(!content.includes('No recognizable'));
});
