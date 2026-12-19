import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeSandbox } from './helpers/sandbox.mjs';

makeSandbox();
const { workspace, chatImport, buildState } = await import('../scripts/workspace.mjs');
const rows = (f) => fs.readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
fs.mkdirSync('.beads');
fs.writeFileSync('.beads/issues.jsonl', [
  { id: 'bd-1', title: 'Design the form', status: 'closed', priority: 'high', milestone: 'Pilot', deps: [] },
  { id: 'bd-2', title: 'Build </script><script>alert(1)</script>', status: 'in_progress', milestone: 'Pilot', assignee: 'ana', deps: ['bd-1'] },
  { id: 'bd-3', title: 'Ship with proof', status: 'open', milestone: 'Launch', deps: ['bd-2'], acceptance_evidence_required: true },
].map((x) => JSON.stringify(x)).join('\n') + '\n');
fs.mkdirSync('lore');
fs.writeFileSync('lore/0001-pilot-first.md', '# 0001. Pilot first\n\n- **Date:** 2027-01-02\n\n## Decision\n\nStart with one team.\n\n## Consequences\n');
fs.mkdirSync('risk');
fs.writeFileSync('risk/gaps.jsonl', JSON.stringify({ id: 'G-001', gap: 'No weekend owner', severity: 'critical', closure_plan: 'Name one', status: 'open' }) + '\n');
fs.mkdirSync('.agents/skills/fox-weekly', { recursive: true });
fs.writeFileSync('.agents/skills/fox-weekly/SKILL.md', '---\nname: fox-weekly\ndescription: Use when it is Friday.\n---\n\n## Steps\n1. Write it.\n2. Send it.\n');

test('workspace builds the page from the repo registers', () => {
  const s = buildState({ name: 'Demo' });
  assert.equal(s.project.name, 'Demo');
  assert.deepEqual(s.milestones.map((m) => [m.id, m.status]), [['Pilot', 'doing'], ['Launch', 'todo']]);
  assert.equal(s.beads[1].owner, 'ana');
  assert.equal(s.lore[0].title, 'Pilot first');
  assert.equal(s.lore[0].decision, 'Start with one team.');
  assert.equal(s.gaps[0].severity, 'high');
  assert.deepEqual(s.skills[0].steps, ['Write it.', 'Send it.']);
  assert.ok(s.personas.length >= 3, 'personas come from the template');
});

test('workspace writes a git-ignored local page whose state cannot break out of its script tag', () => {
  const r = workspace([]);
  assert.equal(r.ok, true);
  assert.equal(r.file, 'fox-workspace.local.html');
  const html = fs.readFileSync(r.file, 'utf8');
  const body = html.match(/<script id="fox-state" type="application\/json">([\s\S]*?)<\/script>/)[1];
  assert.match(JSON.parse(body).beads[1].title, /alert\(1\)/);
  assert.doesNotMatch(body, /<\/script>/);
  assert.equal(workspace(['--bogus']).ok, false);
});

test('chat-import previews by default and writes nothing', () => {
  fs.writeFileSync('p.md', 'Done.\n```json\n{"beads_upsert":[{"id":"bd-9","title":"New task"}],"lore_append":[{"title":"Use SSO","decision":"Yes"}]}\n```');
  const before = fs.readFileSync('.beads/issues.jsonl', 'utf8');
  const r = chatImport(['p.md']);
  assert.equal(r.applied, false);
  assert.ok(r.changes.some((c) => c.includes('bd-9')));
  assert.equal(fs.readFileSync('.beads/issues.jsonl', 'utf8'), before);
  assert.equal(fs.readdirSync('lore').length, 1);
});

test('chat-import --apply updates tasks, decisions, risks, questions, skills and reports', () => {
  fs.writeFileSync('p.json', JSON.stringify({
    beads_upsert: [{ id: 'bd-2', status: 'closed' }, { id: 'bd-3', status: 'closed' }, { id: 'bd-new', title: 'Train team two', milestone: 'Launch' }],
    lore_append: [{ title: 'Use SSO', decision: 'Everyone signs in with SSO.' }],
    gaps_upsert: [{ id: 'G-001', status: 'closed' }, { summary: 'Vendor may raise prices', severity: 'medium' }],
    questions_upsert: [{ id: 'Q-1', q: 'Who approves?' }], questions_answer: [{ id: 'Q-1', a: 'The owner' }],
    skills_upsert: [{ name: 'Weekly Report', description: 'Use when Friday.', steps: ['Draft', 'Send'] }, { name: '../../etc', description: 'x', steps: [] }],
    reports_append: [{ title: 'Status', body: '# On track' }],
    current_state: 'Email only.',
  }));
  const r = chatImport(['p.json', '--apply']);
  assert.equal(r.applied, true);
  const beads = rows('.beads/issues.jsonl');
  assert.equal(beads.find((b) => b.id === 'bd-2').status, 'closed');
  assert.equal(beads.find((b) => b.id === 'bd-3').status, 'open', 'evidence-gated task is not closed from chat');
  assert.ok(r.held.some((h) => h.startsWith('bd-3')));
  assert.equal(beads.find((b) => b.id === 'bd-new').milestone, 'Launch');
  assert.match(fs.readFileSync('lore/0002-use-sso.md', 'utf8'), /Everyone signs in with SSO\.[\s\S]*Source:\*\* chat|Source:\*\* chat[\s\S]*Everyone signs in/);
  const gaps = rows('risk/gaps.jsonl');
  assert.equal(gaps[0].status, 'resolved');
  assert.equal(gaps[1].gap, 'Vendor may raise prices');
  assert.equal(rows('tracks/questions.jsonl')[0].a, 'The owner');
  assert.match(fs.readFileSync('.agents/skills/fox-weekly-report/SKILL.md', 'utf8'), /name: fox-weekly-report[\s\S]*1\. Draft\n2\. Send/);
  assert.ok(fs.existsSync('.agents/skills/fox-etc/SKILL.md'), 'unsafe names are reduced to a slug inside .agents/skills');
  assert.ok(!fs.existsSync('../etc'));
  assert.equal(fs.readdirSync('reports').length, 1);
  assert.equal(fs.readFileSync('tracks/current-state.md', 'utf8'), 'Email only.\n');
});

test('chat-import keeps existing skills unless --force, and rejects non-patches', () => {
  fs.writeFileSync('s.json', JSON.stringify({ skills_upsert: [{ name: 'weekly', description: 'Use when replaced.', steps: ['x'] }] }));
  assert.ok(chatImport(['s.json', '--apply']).held.some((h) => h.includes('--force')));
  assert.match(fs.readFileSync('.agents/skills/fox-weekly/SKILL.md', 'utf8'), /Use when it is Friday/);
  chatImport(['s.json', '--apply', '--force']);
  assert.match(fs.readFileSync('.agents/skills/fox-weekly/SKILL.md', 'utf8'), /Use when replaced/);
  fs.writeFileSync('bad.json', '{"hello":1}');
  assert.equal(chatImport(['bad.json']).ok, false);
  assert.equal(chatImport([]).ok, false);
});

test('fox report: status and update-since from the registers', async () => {
  const { report } = await import('../scripts/report.mjs');
  const s = report(['status']);
  assert.match(s.report, /# Demo|# fox-test|status/);
  const rows = fs.readFileSync('.beads/issues.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  for (const b of rows) b.updated = b.id === 'bd-2' ? '2030-01-05T00:00:00Z' : '2020-01-01T00:00:00Z';
  fs.writeFileSync('.beads/issues.jsonl', rows.map((x) => JSON.stringify(x)).join('\n') + '\n');
  const u = report(['update', '--since', '2030-01-01']).report;
  assert.match(u.split('## Started')[0], /## Finished\n- Build/);
  assert.doesNotMatch(u.split('## Next up')[0], /Design the form/);
  const w = report(['update', '--out', 'reports/u.md']);
  assert.ok(fs.existsSync(w.file));
  assert.equal(report(['--since', 'last week']).ok, false);
  assert.equal(report(['--out', 'x.html']).ok, false);
});

test('fox chat-pack writes instructions with every chat skill and a knowledge snapshot', async () => {
  const { chatPack } = await import('../scripts/report.mjs');
  const r = chatPack(['pack']);
  assert.equal(r.ok, true);
  const sys = fs.readFileSync('pack/CHAT_SYSTEM.md', 'utf8');
  for (const n of ['fox-start', 'fox-team', 'fox-schedule', 'fox-collaborate', 'fox-report']) assert.match(sys, new RegExp(`name: ${n}\\n`));
  assert.match(fs.readFileSync('pack/KNOWLEDGE_SNAPSHOT.md', 'utf8'), /## All tasks[\s\S]*bd-1 \[closed\]/);
});
