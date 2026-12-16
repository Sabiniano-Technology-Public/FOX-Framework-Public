import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Readable } from 'node:stream';
import { makeSandbox } from './helpers/sandbox.mjs';

makeSandbox();
const { guard } = await import('../scripts/guard.mjs');
const git = (...args) => execFileSync('git', args, { stdio: 'pipe' });
const task = { id: 'bd-1', status: 'in_progress', assignee: process.env.USER || 'agent', scope: ['docs/**'], deps: [] };
const save = (...tasks) => fs.writeFileSync('.beads/issues.jsonl', tasks.map(t => JSON.stringify(t)).join('\n'));
const expected = 'a'.repeat(64);
const plan = () => guard(['plan', task.id, expected]);
const held = result => {
  assert.equal(result.ok, false);
  assert.equal(result.status, 'HOLD');
  assert.doesNotMatch(JSON.stringify(result), /private-marker/);
};

test('guard rejects unrelated options and malformed or missing reports without echoing content', async () => {
  held(await guard(['plan', task.id, expected, '--force']));
  held(await guard(['plan', task.id, 'private-marker']));
  for (const input of ['', 'null', '[]', '{}', '{"private-marker":', Buffer.from([0xff])])
    held(await guard(['check', task.id, expected], Readable.from([input])));
});

test('guard binds one claim and the actual staged candidate', async () => {
  fs.mkdirSync('.beads');
  save(task);
  held(await plan()); // no Git repository
  git('init', '-q');
  git('-c', 'user.name=test', '-c', 'user.email=test@example.org', 'commit', '--allow-empty', '-qm', 'start');
  const empty = await plan();
  assert.equal(empty.reason, 'Stage the candidate first.');
  fs.mkdirSync('docs');
  fs.writeFileSync('docs/note.md', 'candidate');
  git('add', 'docs/note.md');
  for (const change of [{ scope: [] }, { scope: ['**'] }, { scope: ['src/**'] },
    { status: 'closed' }, { assignee: 'someone-else' }, { deps: ['bd-absent'] }]) {
    save({ ...task, ...change });
    held(await plan());
  }
  save(task, task);
  held(await plan());
  save(task);
  const before = fs.readFileSync('.beads/issues.jsonl');
  const result = await plan();
  assert.ok(result.ok, result.reason);
  const { pin } = result;
  assert.match(pin, /^[0-9a-f]{64}$/);
  assert.deepEqual(await plan(), { ok: true, status: 'PLANNED', pin });
  const report = {
    pin, expected, negativeControl: 'rejected',
    isolation: { network: false, credentials: false, readOnlySource: true, disposable: true, privileged: false, bounded: true },
    runs: [1, 2, 3].map(sequence => ({ id: 'run-' + sequence, sequence, status: 'passed', sha256: expected })),
  };
  const check = (data = JSON.stringify(report)) => guard(['check', task.id, pin], Readable.from([Buffer.from(data)]));
  assert.deepEqual(await check(), { ok: true, status: 'REVIEW' });
  for (const mutate of [
    r => r.runs.pop(), r => r.runs.push(r.runs[0]), r => r.runs.reverse(),
    r => r.runs[2].id = r.runs[1].id, r => r.runs[1].status = 'timeout',
    r => r.runs[0].sha256 = 'b'.repeat(64), r => r.negativeControl = 'passed',
    r => { r.expected = 'b'.repeat(64); r.runs.forEach(run => run.sha256 = r.expected); },
    r => r.pin = 'c'.repeat(64), r => r.note = 'private-marker',
    ...Object.keys(report.isolation).map(k => r => r.isolation[k] = !r.isolation[k]),
  ]) {
    const copy = structuredClone(report);
    mutate(copy);
    held(await check(JSON.stringify(copy)));
  }
  held(await check(JSON.stringify(report).replace('"network":false', '"network":false,"private-marker":true')));
  held(await check(' '.repeat(16384) + JSON.stringify(report)));
  held(await check(JSON.stringify(report).replace('"network":false', '"network":true,"network":false')));
  assert.deepEqual(fs.readFileSync('.beads/issues.jsonl'), before);
  save({ ...task, scope: ['docs/note.md'] });
  held(await check()); // a new scope needs a new plan even if the file still matches
  save(task);
  git('update-index', '--chmod=+x', 'docs/note.md');
  held(await check());
  git('update-index', '--chmod=-x', 'docs/note.md');
  assert.deepEqual(await check(), { ok: true, status: 'REVIEW' });
  fs.writeFileSync('docs/note.md', 'different');
  git('add', 'docs/note.md');
  held(await check());
  fs.writeFileSync('other.md', 'unexpected');
  git('add', 'other.md');
  held(await plan());
  git('reset', '-q', 'HEAD', '--', 'other.md');
  const blob = git('rev-parse', ':docs/note.md').toString().trim();
  git('update-index', '--add', '--cacheinfo', '100644', blob, 'docs/unsafe!name');
  held(await plan());
  git('reset', '-q', 'HEAD', '--', 'docs/unsafe!name');
  assert.equal((await plan()).ok, true);
  git('update-index', '--add', '--cacheinfo', '120000', blob, 'docs/link');
  held(await plan());
});
