import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeSandbox } from './helpers/sandbox.mjs';

makeSandbox();
const { onboard, checkin, parseMilestones, readProject } = await import('../scripts/onboard.mjs');
const { buildState, brand } = await import('../scripts/workspace.mjs');
const rows = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
fs.mkdirSync('.beads');
fs.writeFileSync('.beads/issues.jsonl', [
  { id: 'bd-1', title: 'Design', status: 'in_progress', deps: [] },
  { id: 'bd-2', title: 'Ship', status: 'open', deps: ['bd-1'], acceptance_evidence_required: true },
  { id: 'bd-3', title: 'Train', status: 'open', deps: [] },
].map((x) => JSON.stringify(x)).join('\n') + '\n');

test('milestones parse from a short text form', () => {
  assert.deepEqual(parseMilestones('Pilot 2027-02..2027-03; Rollout 2027-04; Later'),
    [{ id: 'Pilot', title: 'Pilot', start: '2027-02', end: '2027-03' }, { id: 'Rollout', title: 'Rollout', start: '2027-04', end: '2027-04' },
      { id: 'Later', title: 'Later', start: '', end: '' }]);
});

test('onboard writes the project brief, states and milestones, and turns gaps into questions', async () => {
  const r = await onboard(['--name', 'Portal', '--goal', 'One place for requests', '--current', 'Email only', '--desired', 'Tracked requests',
    '--milestones', 'Pilot 2027-02..2027-03']);
  assert.equal(r.ok, true);
  assert.match(fs.readFileSync('tracks/project.md', 'utf8'), /^# Portal\n[\s\S]*- \*\*Goal:\*\* One place for requests/);
  assert.equal(readProject().goal, 'One place for requests');
  assert.equal(fs.readFileSync('tracks/desired-state.md', 'utf8'), 'Tracked requests\n');
  assert.equal(rows('tracks/milestones.jsonl')[0].start, '2027-02');
  assert.ok(r.open_questions.length >= 4, 'unanswered onboarding questions are kept as open questions');
  const s = buildState();
  assert.equal(s.project.name, 'Portal');
  assert.equal(s.project.goal, 'One place for requests');
  // Re-running keeps earlier answers as defaults.
  await onboard(['--deadline', 'March, fixed']);
  assert.match(fs.readFileSync('tracks/project.md', 'utf8'), /Goal:\*\* One place for requests[\s\S]*Deadline:\*\* March, fixed/);
});

test('checkin updates tasks safely, records decisions with evidence, and logs itself', async () => {
  const r = await checkin(['--done', 'bd-1,bd-2', '--started', 'bd-3', '--decide', 'Pilot with support: smallest team', '--ask', 'Who owns weekends?', '--note', 'good week']);
  assert.equal(r.ok, true);
  const b = rows('.beads/issues.jsonl');
  assert.equal(b.find((x) => x.id === 'bd-1').status, 'closed');
  assert.equal(b.find((x) => x.id === 'bd-2').status, 'open', 'evidence-gated task held');
  assert.equal(b.find((x) => x.id === 'bd-3').status, 'in_progress');
  const lore = fs.readdirSync('lore');
  assert.equal(lore.length, 1);
  const md = fs.readFileSync('lore/' + lore[0], 'utf8');
  assert.match(md, /Source:\*\* check-in\n- \*\*Evidence:\*\* S-001/);
  assert.equal(rows('evidence/sources.jsonl')[0].kind, 'design_conversation');
  assert.ok(rows('tracks/questions.jsonl').some((q) => q.q === 'Who owns weekends?'));
  assert.equal(rows('tracks/checkins.jsonl')[0].note, 'good week');
  assert.equal((await checkin(['--done', 'bd-nope'])).ok, false);
});

test('brand only lets hex colours through and defaults to FOX', () => {
  const b = brand({ product_name: 'Acme Planner', theme: { primary_color: 'red;}body{display:none' }, footer: { show_powered_by: false } });
  assert.equal(b.product, 'Acme Planner');
  assert.equal(b.primary, '#f97316');
  assert.equal(b.show_powered_by, false);
  assert.equal(brand().name, 'FOX');
});
