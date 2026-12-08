import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { makeSandbox } from './helpers/sandbox.mjs';

const dir = makeSandbox();
execSync('git init -q', { cwd: dir });
fs.mkdirSync(path.join(dir, 'scripts/hooks'), { recursive: true });
fs.writeFileSync(path.join(dir, 'scripts/hooks/enforce-task-scope.sh'), '#!/bin/sh\nexit 0\n');
fs.writeFileSync(path.join(dir, 'scripts/hooks/pre-push-guard.sh'), '#!/bin/sh\nexit 0\n');
const hooks = path.join(dir, '.git/hooks');

const { installHooks, hooksStatus, uninstallHooks } = await import('../scripts/install-hooks.mjs');

test('hooksStatus: reports missing before install', () => {
  const s = hooksStatus();
  assert.equal(s.healthy, false);
  assert.ok(s.hooks.every((h) => h.state === 'missing'));
});

test('installHooks: installs both hooks and is idempotent', () => {
  installHooks();
  assert.equal(hooksStatus().healthy, true);
  installHooks(); // second run must not error or create backups of its own hooks
  assert.equal(hooksStatus().healthy, true);
  assert.ok(!fs.existsSync(path.join(hooks, 'pre-commit.pre-fox-backup')));
});

test('installHooks: never clobbers a foreign hook — backs it up and chains it', () => {
  uninstallHooks();
  fs.writeFileSync(path.join(hooks, 'pre-commit'), '#!/bin/sh\necho user-hook\n', { mode: 0o755 });
  const r = installHooks();
  const pc = r.hooks.find((h) => h.hook === 'pre-commit');
  assert.equal(pc.action, 'installed-chained');
  assert.ok(fs.existsSync(path.join(hooks, 'pre-commit.pre-fox-backup')));
  assert.match(fs.readFileSync(path.join(hooks, 'pre-commit'), 'utf8'), /pre-fox-backup/);
  assert.equal(hooksStatus().healthy, true);
});

test('uninstallHooks: restores the original user hook', () => {
  uninstallHooks();
  assert.match(fs.readFileSync(path.join(hooks, 'pre-commit'), 'utf8'), /user-hook/);
  assert.ok(!fs.existsSync(path.join(hooks, 'pre-commit.pre-fox-backup')));
});

test('installHooks --dry-run changes nothing', () => {
  const before = fs.readdirSync(hooks).sort();
  installHooks({ dryRun: true });
  assert.deepEqual(fs.readdirSync(hooks).sort(), before);
});
