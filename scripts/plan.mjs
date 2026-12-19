// Plan pages: a roadmap you can open from the README.
// PLAN.md renders on GitHub (Mermaid) even in private repos; index.html is a
// self-contained page for GitHub Pages; offidia.html is the default notebook.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, writeIfChanged } from './lib/paths.mjs';
import { scrub } from './lib/redact.mjs';
import { loadConfig } from './lib/config.mjs';
import { BEAD_STATUSES } from './native-engines.mjs';

const OUT = 'docs/plan';
const MAX_GRAPH = 120;
const DONE = new Set(['closed']);
const DOING = new Set(['in_progress', 'in_review']);
const STUCK = new Set(['blocked', 'hold']);
class Hold extends Error {}
const need = (ok, reason) => { if (!ok) throw new Hold(reason); };
const clean = s => scrub(String(s ?? '')).replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g, ' ').trim();
const md = s => clean(s).replace(/[|<>`*_[\]]/g, c => '\\' + c);
const mer = s => clean(s).replace(/["<>#;]/g, ' ').slice(0, 80);
const file = rel => path.join(ROOT, rel);
const readText = (rel, limit = 256 << 10) => {
  const f = file(rel);
  if (!fs.existsSync(f)) return '';
  const st = fs.lstatSync(f);
  return st.isFile() && st.size <= limit ? fs.readFileSync(f, 'utf8') : '';
};

export function loadTasks() {
  const text = readText('.beads/issues.jsonl', 4 << 20);
  const tasks = text.split('\n').filter(s => s.trim()).map(s => JSON.parse(s));
  const ids = new Map(tasks.map((t, i) => [t.id, i]));
  need(tasks.length > 0 && tasks.length <= 1000 && ids.size === tasks.length, 'Use 1–1000 distinct tasks');
  const order = [], done = new Set(), visiting = new Set();
  const visit = t => {
    need(t && !visiting.has(t), 'Resolve missing or circular dependencies');
    if (done.has(t)) return;
    need(typeof t.id === 'string' && BEAD_STATUSES.includes(t.status) && Array.isArray(t.deps ?? []),
      'Invalid task data');
    visiting.add(t);
    for (const id of t.deps ?? []) visit(tasks[ids.get(id)]);
    visiting.delete(t); done.add(t); order.push(t);
  };
  tasks.forEach(visit);
  return order;
}

function milestoneOrder(tasks) {
  const mentioned = readText('MILESTONES.md');
  const names = [...new Set(tasks.map(t => t.milestone || 'Unplanned'))];
  const first = new Map();
  tasks.forEach((t, i) => { const m = t.milestone || 'Unplanned'; if (!first.has(m)) first.set(m, i); });
  const at = m => { const i = mentioned.indexOf(m); return i < 0 ? Infinity : i; };
  return names.sort((a, b) => (at(a) - at(b)) || (first.get(a) - first.get(b)));
}

export function decisions() {
  const out = [];
  const log = readText('docs/DECISIONS.md');
  for (const line of log.split('\n')) {
    const m = /^## (.+)$/.exec(line);
    if (m) {
      const slug = m[1].toLowerCase().replace(/[^\w\- ]/g, '').trim().replace(/ /g, '-');
      out.push({ title: clean(m[1]), link: `../DECISIONS.md#${slug}` });
    }
  }
  const lore = file('lore');
  if (fs.existsSync(lore)) {
    for (const f of fs.readdirSync(lore).filter(f => /^\d+.*\.md$/.test(f)).sort().reverse()) {
      const h = /^#\s+(.+)$/m.exec(readText(`lore/${f}`));
      out.push({ title: clean(h ? h[1] : f), link: `../../lore/${f}` });
    }
  }
  return out.slice(0, 40);
}

export function buildPlan({ details = false } = {}) {
  const tasks = loadTasks();
  const num = new Map(tasks.map((t, i) => [t.id, i + 1]));
  const label = t => details ? clean(t.title) || `Task ${num.get(t.id)}` : `Task ${num.get(t.id)}`;
  const mOrder = milestoneOrder(tasks);
  const mName = (m, i) => details ? clean(m) : `Milestone ${i + 1}`;
  const milestones = mOrder.map((m, i) => {
    const list = tasks.filter(t => (t.milestone || 'Unplanned') === m);
    const closed = list.filter(t => DONE.has(t.status)).length;
    return { key: m, name: mName(m, i), total: list.length, closed,
      pct: Math.round((closed / list.length) * 100), tasks: list };
  });
  const isReady = t => !DONE.has(t.status) && !STUCK.has(t.status) && !DOING.has(t.status) &&
    (t.deps ?? []).every(d => DONE.has(tasks[num.get(d) - 1].status));
  const view = t => ({ n: num.get(t.id), title: label(t), status: t.status, priority: t.priority || 'normal',
    owner: details ? clean(t.owner || t.assignee || '') : '',
    milestone: mName(t.milestone || 'Unplanned', mOrder.indexOf(t.milestone || 'Unplanned')),
    deps: (t.deps ?? []).map(d => num.get(d)), ready: isReady(t) });
  const asOf = tasks.map(t => t.updated || t.created || '').sort().pop()?.slice(0, 10) || '';
  return {
    asOf, details,
    counts: { total: tasks.length, closed: tasks.filter(t => DONE.has(t.status)).length,
      doing: tasks.filter(t => DOING.has(t.status)).length, stuck: tasks.filter(t => STUCK.has(t.status)).length,
      ready: tasks.filter(isReady).length },
    milestones: milestones.map(({ tasks: list, key, ...m }) => ({ ...m, tasks: list.map(view) })),
    decisions: decisions(),
  };
}

function mermaid(plan) {
  const all = plan.milestones.flatMap(m => m.tasks);
  const lines = ['```mermaid', 'flowchart LR',
    'classDef closed fill:#d3f9d8,stroke:#2b8a3e,color:#1b4332',
    'classDef doing fill:#d0ebff,stroke:#1971c2,color:#0b2e4f',
    'classDef ready fill:#fff3bf,stroke:#e67700,color:#5c3d00',
    'classDef stuck fill:#ffe3e3,stroke:#c92a2a,color:#5c0a0a',
    'classDef todo fill:#f1f3f5,stroke:#868e96,color:#212529'];
  const cls = t => DONE.has(t.status) ? 'closed' : DOING.has(t.status) ? 'doing'
    : STUCK.has(t.status) ? 'stuck' : t.ready ? 'ready' : 'todo';
  if (all.length > MAX_GRAPH) {
    plan.milestones.forEach((m, i) => lines.push(`  M${i}["${mer(m.name)} · ${m.closed}/${m.total}"]`));
    const where = new Map(); plan.milestones.forEach((m, i) => m.tasks.forEach(t => where.set(t.n, i)));
    const edges = new Set();
    all.forEach(t => t.deps.forEach(d => { const a = where.get(d), b = where.get(t.n); if (a !== b) edges.add(`  M${a} --> M${b}`); }));
    lines.push(...[...edges].sort());
  } else {
    plan.milestones.forEach((m, i) => {
      lines.push(`  subgraph S${i}["${mer(m.name)}"]`);
      m.tasks.forEach(t => lines.push(`    T${t.n}["${t.n}. ${mer(t.title)}"]:::${cls(t)}`));
      lines.push('  end');
    });
    all.forEach(t => t.deps.forEach(d => lines.push(`  T${d} --> T${t.n}`)));
  }
  lines.push('```');
  return lines;
}

export function renderMarkdown(plan) {
  const c = plan.counts;
  const bar = p => '█'.repeat(Math.round(p / 10)) + '░'.repeat(10 - Math.round(p / 10));
  const list = (pick, empty) => {
    const rows = plan.milestones.flatMap(m => m.tasks.filter(pick).map(t =>
      `- **${t.n}.** ${md(t.title)} · ${md(m.name)}${t.owner ? ' · ' + md(t.owner) : ''}${t.priority === 'high' ? ' · high' : ''}`));
    return rows.length ? rows : [`_${empty}_`];
  };
  return [
    '# Plan', '',
    `_Generated by \`./bin/fox plan\` from \`.beads/issues.jsonl\` — do not hand-edit. As of ${plan.asOf || 'n/a'}._`, '',
    `**${c.closed}/${c.total} done** · ${c.doing} in progress · ${c.ready} ready · ${c.stuck} blocked or on hold`, '',
    '[Interactive page](index.html) · [Decisions](#decisions) · [Open in Offidia](#open-in-offidia)', '',
    '## Roadmap', '',
    '| Milestone | Progress | Done |', '|---|---|---|',
    ...plan.milestones.map(m => `| ${md(m.name)} | \`${bar(m.pct)}\` ${m.pct}% | ${m.closed}/${m.total} |`), '',
    '## Dependencies', '',
    'Green: done · blue: in progress · yellow: ready · red: blocked or on hold · grey: waiting.', '',
    ...mermaid(plan), '',
    '## In progress', '', ...list(t => DOING.has(t.status), 'Nothing in progress.'), '',
    '## Ready to start', '', ...list(t => t.ready, 'Nothing ready.'), '',
    '## Blocked or on hold', '', ...list(t => STUCK.has(t.status), 'Nothing blocked.'), '',
    '## Decisions', '',
    ...(plan.decisions.length ? plan.decisions.map(d => `- [${md(d.title)}](${d.link})`) : ['_No decisions recorded yet._']), '',
    '## Open in Offidia', '',
    'Offidia imports local files only. Download [`offidia.html`](offidia.html) (numbered cards, statuses, dependencies), then in',
    '[Offidia](https://cr545l.github.io/offidia/#p/p-start) enter edit mode and choose **Import → From offidia…**.',
    'For titles, owners and documents, export a detailed copy outside the checkout:', '',
    '```sh', './bin/fox notebook export ../planning.html --details --doc MILESTONES.md', '```', '',
    'After editing, run `./bin/fox notebook review ../saved-copy.html`. Git stays authoritative.', '',
  ].join('\n');
}

export function renderHtml(plan) {
  const data = JSON.stringify(plan).replaceAll('<', '\\u003c');
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Plan</title>
<style>
:root{--ink:#1d2327;--muted:#5f6b73;--line:#dfe3e6;--bg:#fafbfc;--done:#2b8a3e;--doing:#1971c2;--ready:#e67700;--stuck:#c92a2a}
@media(prefers-color-scheme:dark){:root{--ink:#e9ecef;--muted:#a5b0b8;--line:#343a40;--bg:#16191c}}
body{margin:0;font:15px/1.5 system-ui,sans-serif;color:var(--ink);background:var(--bg)}
main{max-width:1100px;margin:auto;padding:2rem 1.25rem}h1{margin:0 0 .25rem}.muted{color:var(--muted)}
.ms{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:.75rem;margin:1rem 0 2rem}
.card{border:1px solid var(--line);border-radius:8px;padding:.75rem 1rem;background:color-mix(in srgb,var(--bg) 92%,#888)}
.meter{height:6px;background:var(--line);border-radius:3px;overflow:hidden}.meter i{display:block;height:100%;background:var(--done)}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem}
.col h3{font-size:.85rem;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
.task{border-left:4px solid var(--line);padding:.4rem .6rem;margin:.4rem 0;background:color-mix(in srgb,var(--bg) 94%,#888);border-radius:4px}
.task small{display:block;color:var(--muted)}.closed{border-color:var(--done)}.doing{border-color:var(--doing)}.ready{border-color:var(--ready)}.stuck{border-color:var(--stuck)}
input{font:inherit;padding:.4rem .6rem;border:1px solid var(--line);border-radius:6px;width:min(320px,100%);background:transparent;color:inherit}
a{color:var(--doing)}
</style>
<main><h1>Plan</h1><p class="muted" id="sum"></p>
<h2>Roadmap</h2><div class="ms" id="ms"></div>
<h2>Board</h2><p><input id="q" placeholder="Filter tasks" aria-label="Filter tasks"></p><div class="cols" id="cols"></div>
<h2>Decisions</h2><ul id="dec"></ul>
<h2>Open in Offidia</h2><p>Offidia imports local files only. Download <a href="offidia.html" download>offidia.html</a>, open
<a href="https://cr545l.github.io/offidia/#p/p-start">Offidia</a>, enter edit mode and choose <b>Import → From offidia…</b>.
Git stays authoritative.</p>
<p class="muted">Generated by <code>./bin/fox plan</code>. <a href="PLAN.md">Markdown version</a>.</p></main>
<script type="application/json" id="plan">${data}</script>
<script>
const P=JSON.parse(document.getElementById('plan').textContent),$=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const k=t=>t.status==='closed'?'closed':['in_progress','in_review'].includes(t.status)?'doing':['blocked','hold'].includes(t.status)?'stuck':t.ready?'ready':'todo';
const C=P.counts;$('sum').textContent=C.closed+'/'+C.total+' done · '+C.doing+' in progress · '+C.ready+' ready · '+C.stuck+' blocked · as of '+(P.asOf||'n/a');
for(const m of P.milestones){const c=el('div','card');c.append(el('b',null,m.name),el('div','muted',m.closed+'/'+m.total+' done · '+m.pct+'%'));const b=el('div','meter'),i=el('i');i.style.width=m.pct+'%';b.append(i);c.append(b);$('ms').append(c)}
const cols=[['doing','In progress'],['ready','Ready'],['todo','Waiting'],['stuck','Blocked or on hold'],['closed','Done']];
function draw(){const q=$('q').value.toLowerCase();$('cols').replaceChildren();for(const[key,name]of cols){const col=el('div','col');col.append(el('h3',null,name));
for(const m of P.milestones)for(const t of m.tasks){if(k(t)!==key)continue;if(q&&!(t.title+' '+m.name+' '+t.owner).toLowerCase().includes(q))continue;
const d=el('div','task '+key);d.append(el('span',null,t.n+'. '+t.title),el('small',null,[m.name,t.owner,t.priority==='high'?'high':'',t.deps.length?'needs '+t.deps.join(', '):''].filter(Boolean).join(' · ')));col.append(d)}
$('cols').append(col)}}
$('q').addEventListener('input',draw);draw();
for(const d of P.decisions){const li=el('li'),a=el('a',null,d.title);a.href=d.link;li.append(a);$('dec').append(li)}
if(!P.decisions.length)$('dec').append(el('li','muted','No decisions recorded yet.'));
</script></html>
`;
}

export async function plan(args = []) {
  try {
    const check = args.includes('--check');
    const unknown = args.filter(a => a !== '--check');
    need(!unknown.length, 'Usage: fox plan [--check]');
    const cfg = loadConfig();
    const data = buildPlan({ details: cfg?.plan?.details === true });
    const files = { [`${OUT}/PLAN.md`]: renderMarkdown(data), [`${OUT}/index.html`]: renderHtml(data) };
    if (check) {
      const stale = Object.entries(files).filter(([rel, body]) => readText(rel, 8 << 20) !== body).map(([rel]) => rel);
      return { ok: stale.length === 0, stale };
    }
    fs.mkdirSync(file(OUT), { recursive: true });
    for (const [rel, body] of Object.entries(files)) writeIfChanged(file(rel), body);
    const nb = file(`${OUT}/offidia.html`);
    if (fs.existsSync(nb)) fs.rmSync(nb);
    const { notebook } = await import('./notebook.mjs');
    const exported = notebook(['export', path.relative(ROOT, nb)], ROOT);
    return { ok: true, tasks: data.counts.total, milestones: data.milestones.length, details: data.details,
      decisions: data.decisions.length, offidia: exported.ok, files: [...Object.keys(files), `${OUT}/offidia.html`] };
  } catch (e) {
    return { ok: false, status: 'HOLD', reason: e instanceof Hold ? e.message : 'Check the task register format' };
  }
}

export function planEnabled() {
  const cfg = loadConfig();
  return cfg?.plan?.enabled === true || fs.existsSync(file(`${OUT}/PLAN.md`));
}
