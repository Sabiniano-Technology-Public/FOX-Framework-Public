import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeSandbox } from './helpers/sandbox.mjs';

const root = makeSandbox();
const { plan, buildPlan, renderMarkdown, planEnabled } = await import('../scripts/plan.mjs');
const save = rows => fs.writeFileSync('.beads/issues.jsonl', rows.map(x => JSON.stringify(x)).join('\n'));
const tasks = [
  { id: 'bd-1', title: 'Secret roadmap item', status: 'closed', priority: 'high', milestone: 'Launch "beta"',
    deps: [], updated: '2026-12-01T10:00:00Z' },
  { id: 'bd-2', title: 'Write <script>alert(1)</script> docs', status: 'open', milestone: 'Launch "beta"',
    owner: 'Avery', deps: ['bd-1'], updated: '2026-12-02T10:00:00Z' },
  { id: 'bd-3', title: 'Ship it', status: 'in_progress', milestone: 'Later', deps: ['bd-2'],
    updated: '2026-12-03T10:00:00Z' },
];
fs.mkdirSync('.beads');
save(tasks);
fs.mkdirSync('docs');
fs.writeFileSync('docs/DECISIONS.md', '# Decisions\n## Use Rust for the API\nBody\n');
fs.mkdirSync('lore');
fs.writeFileSync('lore/0001-adopt-fox.md', '# Adopt FOX\n');

test('default plan hides titles, owners and milestone names', async () => {
  assert.equal(planEnabled(), false);
  const r = await plan([]);
  assert.equal(r.ok, true);
  assert.equal(r.offidia, true);
  const out = fs.readFileSync('docs/plan/PLAN.md', 'utf8') + fs.readFileSync('docs/plan/index.html', 'utf8');
  assert.doesNotMatch(out, /Secret roadmap|Avery|Launch|alert\(1\)/);
  assert.match(out, /Task 1/);
  assert.match(out, /```mermaid/);
  assert.match(out, /T1 --> T2/);
  assert.match(out, /Use Rust for the API/);
  assert.match(out, /Adopt FOX/);
  assert.equal(planEnabled(), true);
});

test('output is deterministic and --check detects staleness', async () => {
  const first = fs.readFileSync('docs/plan/PLAN.md', 'utf8');
  await plan([]);
  assert.equal(fs.readFileSync('docs/plan/PLAN.md', 'utf8'), first);
  assert.equal((await plan(['--check'])).ok, true);
  save([...tasks.slice(0, 2), { ...tasks[2], status: 'closed', updated: '2026-12-04T10:00:00Z' }]);
  const stale = await plan(['--check']);
  assert.equal(stale.ok, false);
  assert.deepEqual(stale.stale.sort(), ['docs/plan/PLAN.md', 'docs/plan/index.html']);
  save(tasks);
});

test('details mode shows titles safely escaped', () => {
  const md = renderMarkdown(buildPlan({ details: true }));
  assert.match(md, /Secret roadmap item/);
  assert.match(md, /Avery/);
  assert.doesNotMatch(md, /<script>/);
  assert.match(md, /As of 2026-12-03/);
});

test('html escapes embedded data', async () => {
  fs.writeFileSync('fox.config.yaml', 'preset: test\nplan:\n  details: true\n');
  await plan([]);
  const html = fs.readFileSync('docs/plan/index.html', 'utf8');
  const data = html.split('id="plan">')[1].split('</script>')[0];
  assert.doesNotMatch(data, /</);
  assert.match(data, /Secret roadmap item/);
});

test('circular or missing dependencies hold without writing', async () => {
  fs.rmSync('docs/plan', { recursive: true });
  save([{ id: 'a', status: 'open', deps: ['b'] }, { id: 'b', status: 'open', deps: ['a'] }]);
  const r = await plan([]);
  assert.equal(r.ok, false);
  assert.equal(fs.existsSync('docs/plan'), false);
  save([{ id: 'a', status: 'open', deps: ['missing'] }]);
  assert.equal((await plan([])).ok, false);
  assert.equal((await plan(['--bogus'])).ok, false);
  assert.ok(root);
});
