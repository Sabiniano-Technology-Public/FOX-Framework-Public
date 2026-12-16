import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { makeSandbox } from './helpers/sandbox.mjs';

const root = makeSandbox();
const { notebook } = await import('../scripts/notebook.mjs');
const tasks = [
  { id: 'bd-101', title: 'Search </script><img src=x>', status: 'in_progress', priority: 'high',
    milestone: 'First release', owner: 'Example editor', deps: [], acceptance_evidence: 'private evidence' },
  { id: 'bd-102', title: 'Document', status: 'open', deps: ['bd-101'], description: 'private description' },
];
fs.mkdirSync('.beads');
const save = rows => fs.writeFileSync('.beads/issues.jsonl', rows.map(x => JSON.stringify(x)).join('\n'));
save(tasks);
const call = (...args) => notebook(args, root);
const parse = file => JSON.parse(fs.readFileSync(file, 'utf8').split('id="offidia-doc">')[1].split('</script>')[0]);

test('minimal snapshot is deterministic, local, structured and exclusive', () => {
  for (const file of ['one.html', 'two.html']) assert.equal(call('export', file).ok, true);
  const raw = fs.readFileSync('one.html', 'utf8');
  assert.equal(raw, fs.readFileSync('two.html', 'utf8'));
  assert.doesNotMatch(raw, /bd-101|First release|Example editor|src=x|private |https?:/);
  assert.equal(call('export', 'one.html', '--details').ok, false);
  const doc = parse('one.html');
  assert.equal(doc.format, 'offidia/notes');
  const db = doc.pages.find(p => p.db);
  const [first, next] = doc.pages.filter(p => p.parent === db.id);
  assert.deepEqual(next.props.needs, [first.id]);
  assert.deepEqual(first.props.unlocks, [next.id]);
  assert.equal(db.db.views[0].type, 'board');
  assert.deepEqual(call('review', 'one.html').changes, []);
});

test('selective details, inert documentation and no arbitrary reads', () => {
  fs.writeFileSync('MILESTONES.md', '# Outcomes\nOpen <img src=x>\napi_key = abcdefgh');
  const dir = fs.mkdtempSync(path.join(path.dirname(root), 'fox-export-'));
  const work = path.join(dir, 'work.html');
  assert.equal(call('export', 'work.html', '--details').ok, false);
  assert.ok(call('export', work, '--details', '--doc', 'MILESTONES.md').ok);
  const raw = fs.readFileSync(work, 'utf8');
  assert.doesNotMatch(raw, /<img|abcdefg|private |<\/script><|<script src/);
  assert.match(raw, /First release/);
  assert.match(raw, /Outcomes/);
  for (const file of ['../outside.md', '.beads/issues.jsonl', '/README.md', 'secrets.md']) {
    assert.equal(call('export', path.join(dir, 'bad.html'), '--doc', file).ok, false);
  }
  assert.ok(!fs.existsSync(path.join(dir, 'bad.html')));
  fs.rmSync(dir, { recursive: true });
});

test('review is a bounded proposal, including after page IDs change on import', () => {
  const original = fs.readFileSync('.beads/issues.jsonl', 'utf8');
  const doc = parse('one.html');
  const db = doc.pages.find(p => p.db);
  const rows = doc.pages.filter(p => p.parent === db.id);
  db.id = 'renamed';
  rows.forEach(p => { p.parent = db.id; });
  rows[0].props.state = 'closed';
  rows[0].props.priority = 'low';
  const review = () => {
    fs.writeFileSync('edits.html', '<script type="application/offidia+json" id="offidia-doc">' +
      JSON.stringify(doc) + '</script><script>throw Error()</script>');
    return call('review', 'edits.html');
  };
  assert.equal(review().changes[0].status, 'closed');
  assert.equal(review().changes[0].priority, 'low');
  doc.pages.push(rows[0]);
  assert.equal(review().ok, false);
  doc.pages.pop();
  rows[1].props.needs = [];
  assert.equal(review().ok, false);
  rows[1].props.needs = [rows[0].id];
  rows[0].props.unlocks = [];
  assert.equal(review().ok, false);
  rows[0].props.unlocks = [rows[1].id];
  rows[0].props.ref = 'Task 2';
  assert.equal(review().ok, false);
  rows[0].props.ref = 'Task 1';
  rows[0].props.state = 'arbitrary';
  assert.equal(review().ok, false);
  rows[0].props.state = 'closed';
  save([...tasks].reverse());
  assert.equal(review().ok, false);
  save(tasks);
  assert.equal(fs.readFileSync('.beads/issues.jsonl', 'utf8'), original);
});

test('invalid sources and malformed notebooks fail without echoing data', () => {
  for (const rows of [[...tasks, tasks[0]], [tasks[1]], [{ ...tasks[0], deps: ['bd-101'] }]]) {
    save(rows);
    assert.equal(call('export', 'bad.html').ok, false);
  }
  save(tasks);
  fs.writeFileSync('bad-input.html', 'private content');
  assert.equal(call('review', 'bad-input.html').ok, false);
  assert.doesNotMatch(JSON.stringify(call('review', 'bad-input.html')), /private content/);
  assert.equal(call('export', path.join(root, 'bad.md')).ok, false);
  assert.ok(!fs.existsSync('bad.html'));
});
