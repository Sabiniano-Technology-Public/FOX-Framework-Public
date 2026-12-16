// Local exchange with Offidia. Read the document block as data, never as an app.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { ROOT } from './lib/paths.mjs';
import { scrub } from './lib/redact.mjs';
import { BEAD_STATUSES } from './native-engines.mjs';

const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const open = '<script type="application/offidia+json" id="offidia-doc">';
const priorities = ['high', 'normal', 'low'];
const clean = s => scrub(String(s ?? '')).replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g, ' ');
const escape = s => clean(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
class Hold extends Error {}
function need(ok, reason = 'Invalid notebook or task data') {
  if (!ok) throw new Hold(reason);
}

function read(file, limit) {
  const stat = fs.lstatSync(file);
  need(stat.isFile() && stat.size <= limit, 'Use a smaller regular file');
  const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const bytes = Buffer.alloc(stat.size + 1);
    need(fs.readSync(fd, bytes) === stat.size, 'Input changed during read');
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, stat.size));
  } finally { fs.closeSync(fd); }
}

function source(name) {
  let file = ROOT;
  for (const part of name.split('/')) {
    file = path.join(file, part);
    need(!fs.lstatSync(file).isSymbolicLink(), 'Select a file without symlinks');
  }
  return file;
}

function graph() {
  const text = read(source('.beads/issues.jsonl'), 4 << 20);
  const tasks = text.split('\n').filter(s => s.trim()).map(s => JSON.parse(s));
  const ids = new Map(tasks.map((t, i) => [t.id, i]));
  need(tasks.length > 0 && tasks.length <= 1000 && ids.size === tasks.length, 'Use 1–1000 distinct tasks');
  const done = new Set(), visiting = new Set();
  function visit(t) {
    need(t && !visiting.has(t), 'Resolve missing or circular dependencies');
    if (done.has(t)) return;
    need(typeof t.id === 'string' && t.id && BEAD_STATUSES.includes(t.status) &&
      priorities.includes(t.priority ?? 'normal') && Array.isArray(t.deps) && t.deps.length <= 100 &&
      new Set(t.deps).size === t.deps.length);
    visiting.add(t);
    for (const id of t.deps) visit(tasks[ids.get(id)]);
    visiting.delete(t);
    done.add(t);
  }
  tasks.forEach(visit);
  return { tasks, ids, pin: digest(tasks) };
}

function database() {
  const prop = (id, name, type, extra = {}) => ({ id, name, type, ...extra });
  const option = (id, color, group) => ({ id, name: id[0].toUpperCase() + id.slice(1).replace('_', ' '), color, group });
  const link = (id, name, pair) => prop(id, name, 'relation', { db: 'p-tasks', pair });
  return {
    deps: { blockedBy: 'needs', blocking: 'unlocks', shift: 'none' },
    props: [
      prop('title', 'Task', 'title'),
      prop('state', 'Status', 'status', { options: [
        option('open', 'default', 'todo'), option('ready', 'green', 'todo'), option('planned', 'gray', 'todo'),
        option('in_progress', 'blue', 'doing'), option('in_review', 'purple', 'doing'),
        option('blocked', 'orange', 'doing'), option('hold', 'red', 'doing'), option('closed', 'green', 'done'),
      ] }),
      prop('priority', 'Priority', 'select', { options: priorities.map((x,i) => option(x, ['red','blue','gray'][i])) }),
      prop('owner', 'Owner', 'text'), prop('due', 'Due', 'date'), prop('goal', 'Milestone', 'text'),
      link('needs', 'Depends on', 'unlocks'), link('unlocks', 'Unblocks', 'needs'),
      prop('ref', 'Reference', 'text'), prop('foxKey', 'FOX snapshot', 'text'),
    ],
    views: [
      { id: 'v-board', type: 'board', group: 'state', name: 'Board', groupCfg: { hideEmpty: true },
        hidden: ['state','unlocks','ref','foxKey'], cover: 'none' },
      { id: 'v-plan', type: 'table', name: 'Plan', widths: { title: 280 }, hidden: ['foxKey'] },
      { id: 'v-due', type: 'calendar', name: 'Deadlines', date: 'due', hidden: ['foxKey'] },
    ],
  };
}

function document({ tasks, ids, pin }, details, docs) {
  let count = 0;
  const block = (type, data) => ({ id: 'b-' + ++count, type, ...data });
  const text = (type, s) => block(type, { html: escape(s) });
  const page = (id, title, icon, blocks, parent = 'p-home') => ({ id, parent, title, icon, blocks });
  const ready = tasks.filter(t => t.status === 'open' && t.deps.every(id => tasks[ids.get(id)].status === 'closed'));
  const child = id => block('page', { page: id });
  const home = page('p-home', 'Project desk', '🦊', [
    text('callout', tasks.length + ' tasks · ' + ready.length + ' open with dependencies met · ' +
      tasks.filter(t => t.status === 'closed').length + ' closed at export'),
    text('p', 'Open a card for acceptance notes. Switch to Plan for dependencies or set a due date to use Deadlines.'),
    block('database', { db: 'p-tasks' }),
    text('h2', 'Project handbook'), child('p-brief'), child('p-docs'), child('p-decisions'), child('p-review'),
    text('p', 'Card moves are proposals. Review status and priority against Git before accepting changes.'),
  ], null);
  home.fullWidth = true;
  const board = page('p-tasks', 'Tasks', '📋', []);
  board.db = database();
  const rows = tasks.map((t, i) => {
    const alias = 'Task ' + (i + 1);
    const row = page('p-row-' + i, details ? clean(t.title) || alias : alias, '', [
      text('h2', 'Acceptance'), text('todo', 'Agree on a single observable outcome and allowed changes.'),
      text('todo', 'Check dependencies and attach a safe evidence reference.'),
      text('todo', 'Record an independent decision before changing Git.'),
      text('h2', 'Handoff'), text('p', 'Last confirmed step · first difference · next action and owner'),
    ], board.id);
    row.blocks.unshift(text('p', alias + ' · Check the latest task in Git before changing its state.'));
    row.props = { foxKey: pin + '-' + i, ref: details ? clean(t.id) : alias,
      state: t.status, priority: t.priority ?? 'normal', needs: t.deps.map(id => 'p-row-' + ids.get(id)),
      unlocks: [], owner: details ? clean(t.assignee || t.owner) : '', goal: details ? clean(t.milestone || t.phase) : '' };
    return row;
  });
  tasks.forEach((t, i) => t.deps.forEach(id => rows[ids.get(id)].props.unlocks.push(rows[i].id)));
  const articles = docs.map((name, i) => {
    need(/^(?:README|MILESTONES|(?:tracks|lore|scouts|docs|sprints)(?:\/[\w-]+)+)\.md$/.test(name),
      'Choose an approved Markdown path');
    const body = scrub(read(source(name), 128 << 10));
    const blocks = [];
    for (const line of body.split(/\r?\n/).filter(Boolean)) {
      const prev = blocks.at(-1);
      if (/^\|.+\|$/.test(line)) {
        const cells = line.slice(1, -1).split('|').map(cell => escape(cell.trim()));
        if (cells.every(cell => /^:?-+:?$/.test(cell))) continue;
        if (prev?.type === 'table' && prev.rows[0].length === cells.length) prev.rows.push(cells);
        else blocks.push(block('table', { hrow: true, rows: [cells] }));
      } else {
        const m = /^(#{1,3}|[-*]) +(.+)/.exec(line);
        blocks.push(m ? text(m[1][0] === '#' ? 'h' + m[1].length : 'bullet', m[2]) : text('p', line));
      }
    }
    return page('p-article-' + i, name, '📄', blocks, 'p-docs');
  });
  const pages = [home, board, ...rows, ...articles,
    page('p-brief', 'Milestones', '🎯', [
      text('h2', 'Next outcome'), text('p', 'Who benefits and what will they be able to do?'),
      block('table', { hrow: true, rows: [['Milestone','Owner','Target','Acceptance check'],['First review','','','']] }),
      text('todo', 'Link the relevant task cards and confirm their order.'),
    ]),
    page('p-docs', 'Documentation', '📚', [
      text('p', 'Keep current behaviour, proposed changes and open questions separate.'),
      ...articles.map(a => child(a.id)), text('h2', 'Working notes'), text('p', 'Add a page or link a task with @.'),
    ]),
    page('p-decisions', 'Decision log', '🧭', [
      block('table', { hrow: true, rows: [['Task','Decision','Reason','Reviewer','Revisit when'],['','Pending','','','']] }),
    ]),
    page('p-review', 'Review checklist', '🔍', [
      text('p', 'Copy for one candidate. Hold at the first missing check, mismatch or timeout. Keep the failed attempt.'),
      ...['Pin scope, revision, inputs and the independent expected result.',
        'Use a disposable unprivileged runner with no credentials or network, read-only inputs and resource limits.',
        'Confirm the known bad case fails for the expected reason.',
        'Record three distinct matching runs in order. Never substitute a retry.',
        'Check the destination if an earlier write is uncertain. Ask a reviewer to decide.'].map(s => text('todo', s)),
    ]),
  ];
  return { format: 'offidia/notes', version: 1, title: 'FOX Project', docId: 'fox-' + pin.slice(0,16),
    home: home.id, pages, assets: {} };
}

function review(file, { tasks, pin, ids: dataIndex }) {
  const html = read(file, 24 << 20);
  const start = html.indexOf(open), end = html.indexOf('</script>', start + open.length);
  need(start >= 0 && end > start && start === html.lastIndexOf(open));
  const doc = JSON.parse(html.slice(start + open.length, end));
  need(doc.format === 'offidia/notes' && doc.version === 1 && Array.isArray(doc.pages));
  const boards = doc.pages.filter(p => p.db?.props?.some(x => x.id === 'foxKey'));
  need(boards.length === 1 && boards[0].id, 'Keep exactly one FOX board per notebook');
  const board = boards[0];
  for (const col of database().props.filter(c => c.options)) {
    const found = board.db.props.filter(c => c.id === col.id);
    need(found.length === 1 && found[0].type === col.type && found[0].options.length === col.options.length &&
      col.options.every(o => found[0].options.some(x => x.id === o.id && x.name === o.name)), 'Restore the original options');
  }
  const rows = doc.pages.filter(p => p.parent === board.id);
  const byKey = new Map(rows.map(p => [p.props?.foxKey, p]));
  need(new Set(rows.map(r => r.id)).size === rows.length && rows.every(r => typeof r.id === 'string' && r.id));
  need(rows.length === tasks.length && byKey.size === tasks.length, 'Check for missing, added or duplicate cards');
  const changes = [];
  const pageId = i => byKey.get(pin + '-' + i)?.id;
  const unlocks = tasks.map(() => []);
  tasks.forEach((t, i) => t.deps.forEach(id => unlocks[dataIndex.get(id)].push(pageId(i))));
  const same = (a = [], b) => Array.isArray(a) && a.length === b.length && b.every(id => a.includes(id));
  tasks.forEach((t, i) => {
    const row = byKey.get(pin + '-' + i)?.props;
    need(row, 'Stale or unrelated board. Export a fresh snapshot');
    need(row.ref === 'Task ' + (i + 1) || row.ref === clean(t.id), 'Restore original card references');
    const deps = t.deps.map(id => pageId(dataIndex.get(id)));
    need(same(row.needs, deps) && same(row.unlocks, unlocks[i]),
      'Review changed dependencies in Git before using this board');
    need(BEAD_STATUSES.includes(row.state) && priorities.includes(row.priority));
    if (row.state !== t.status || row.priority !== (t.priority ?? 'normal')) {
      changes.push({ task: i + 1, before: { status: t.status, priority: t.priority ?? 'normal' },
        status: row.state, priority: row.priority,
        waitingOn: t.deps.filter(id => tasks[dataIndex.get(id)].status !== 'closed').map(id => dataIndex.get(id) + 1) });
    }
  });
  return { ok: true, mode: 'preview', changes, applied: false };
}

export function notebook([action, name, ...flags], cwd) {
  try {
    need(name && /\.html$/i.test(name), 'Choose an .html file');
    const file = path.resolve(cwd, name);
    const data = graph();
    if (action === 'review' && !flags.length) return review(file, data);
    need(action === 'export', 'Use notebook export or notebook review');
    const docs = [];
    let details = false;
    while (flags.length) {
      const flag = flags.shift();
      if (flag === '--details') details = true;
      else if (flag === '--doc' && flags.length && docs.length < 8) docs.push(flags.shift());
      else throw new Hold('Use --details or up to eight --doc paths');
    }
    if (details || docs.length) {
      const dest = path.relative(fs.realpathSync(ROOT), fs.realpathSync(path.dirname(file)));
      need(dest === '..' || dest.startsWith('..' + path.sep) || path.isAbsolute(dest),
        'Save detailed exports outside the project');
    }
    const doc = document(data, details, docs);
    const json = JSON.stringify(doc).replaceAll('<', '\\u003c');
    need(Buffer.byteLength(json) < 8 << 20, 'Select fewer documents');
    const html = '<!doctype html>\n<meta charset="utf-8">\n<title>FOX project notebook</title>\n' +
      '<h1>FOX project notebook</h1><p>In Offidia, choose Import → From offidia… and select this file.</p>\n' +
      open + '\n' + json + '\n</script>\n';
    fs.writeFileSync(file, html, { flag: 'wx', mode: 0o600 });
    return { ok: true, tasks: data.tasks.length, details, documents: docs.length };
  } catch (e) {
    return { ok: false, status: 'HOLD', reason: e instanceof Hold ? e.message :
      e.code === 'EEXIST' ? 'Choose a new filename' : 'Check the selected files and data format' };
  }
}
