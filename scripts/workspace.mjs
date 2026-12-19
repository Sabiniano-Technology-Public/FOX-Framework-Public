// Bridge between a FOX repo and the chat-only workspace page.
//   fox workspace [out.html] [--name "Project"]   repo registers → one self-contained page
//   fox chat-import <patch.json|-> [--apply]       a FOX_PATCH from any chat → repo registers (preview by default)
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ROOT, p, readJSONL, writeJSONL, ensureDir, nowISO } from './lib/paths.mjs';
import { scrub } from './lib/redact.mjs';
import { gapAdd, gapResolve } from './lib/risk.mjs';
import { createSkill } from './create-skill.mjs';
import { sourceAdd } from './lib/evidence.mjs';
import { loadConfig } from './lib/config.mjs';

const TEMPLATE = fileURLToPath(new URL('../docs/workspace/fox-workspace.html', import.meta.url));
const STATE = /(<script id="fox-state" type="application\/json">)[\s\S]*?(<\/script>)/;
const txt = (v, n = 500) => scrub(String(v ?? '')).replace(/[\x00-\x09\x0b-\x1f]/g, ' ').slice(0, n);
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
const GROUP = { open: 'todo', ready: 'todo', planned: 'todo', in_progress: 'doing', in_review: 'doing', blocked: 'stuck', hold: 'stuck', closed: 'done' };

// ───────────────────────── repo → page ─────────────────────────
function lore() {
  const dir = p('lore');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /^\d{4}-.*\.md$/.test(f)).sort().map((f) => {
    const md = read(path.join(dir, f));
    const decision = (md.match(/## Decision\n([\s\S]*?)(\n## |$)/) || [])[1] || '';
    return { id: f.slice(0, 4), title: txt((md.match(/^# (?:\d+\.\s*)?(.+)$/m) || [])[1] || f, 200),
      decision: txt(decision.trim(), 1000), date: (md.match(/\*\*Date:\*\*\s*(\S+)/) || [])[1] || '' };
  });
}

function skills() {
  const dir = p('.agents/skills');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).sort().flatMap((d) => {
    const md = read(path.join(dir, d, 'SKILL.md'));
    if (!md) return [];
    const steps = ((md.match(/## Steps\n([\s\S]*?)(\n## |$)/) || [])[1] || '').split('\n')
      .map((l) => l.match(/^\d+\.\s+(.+)/)?.[1]).filter(Boolean).map((s) => txt(s, 400));
    return [{ name: d, description: txt((md.match(/^description:\s*(.+)$/m) || [])[1], 300), steps }];
  });
}

// White-label settings from fox.config.yaml that the page and chat pack can show. Colours are checked so
// nothing but a hex colour reaches the page's CSS.
export function brand(wl = {}) {
  const hex = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : d);
  return { name: txt(wl.short_prefix || 'FOX', 40), product: txt(wl.product_name || 'FOX', 80), tagline: txt(wl.tagline, 160),
    org: txt(wl.org_name, 80), primary: hex(wl.theme?.primary_color, '#f97316'), accent: hex(wl.theme?.accent_color, '#fbbf24'),
    show_powered_by: wl.footer?.show_powered_by !== false };
}

export function buildState({ name } = {}) {
  const beads = readJSONL(p('.beads/issues.jsonl')).filter((b) => b.status !== 'deleted');
  const dated = Object.fromEntries(readJSONL(p('tracks/milestones.jsonl')).map((m) => [m.id, m]));
  const names = [...new Set(beads.map((b) => b.milestone).filter(Boolean))];
  for (const id of Object.keys(dated)) if (!names.includes(id)) names.push(id);
  const milestones = names.map((m) => {
    const list = beads.filter((b) => b.milestone === m);
    const status = list.length && list.every((b) => b.status === 'closed') ? 'done' : list.some((b) => GROUP[b.status] !== 'todo') ? 'doing' : 'todo';
    const d = dated[m] || {};
    return { id: txt(m, 40), title: txt(d.title || m, 200), start: d.start || '', end: d.end || d.start || '', status: d.status || status };
  });
  let pkg = {};
  try { pkg = JSON.parse(read(p('package.json')) || '{}'); } catch {}
  const proj = read(p('tracks/project.md'));
  const wl = loadConfig()?.whitelabel || {};
  let defaults = {};
  try { defaults = JSON.parse(read(TEMPLATE).match(/<script id="fox-state" type="application\/json">([\s\S]*?)<\/script>/)[1]); } catch {}
  return {
    format: 'fox-workspace', version: 1,
    project: { name: txt(name || (proj.match(/^# (.+)$/m) || [])[1] || pkg.name || path.basename(ROOT), 120),
      goal: txt((proj.match(/^- \*\*Goal:\*\* (.+)$/m) || [])[1] || pkg.description, 400), updated: nowISO().slice(0, 10) },
    brand: brand(wl),
    current_state: txt(read(p('tracks/current-state.md')).trim(), 4000),
    desired_state: txt(read(p('tracks/desired-state.md')).trim(), 4000),
    milestones,
    beads: beads.map((b) => ({ id: b.id, title: txt(b.title, 200), status: GROUP[b.status] ? b.status : 'open', priority: b.priority || 'normal',
      milestone: txt(b.milestone || '', 40), owner: txt(b.owner || b.assignee || '', 80), deps: b.deps || [],
      ...(b.acceptance ? { check: txt(b.acceptance, 300) } : {}) })),
    scouts: [],
    lore: lore(),
    gaps: readJSONL(p('risk/gaps.jsonl')).map((g) => ({ id: g.id, severity: g.severity === 'critical' ? 'high' : g.severity || 'medium',
      summary: txt(g.gap || g.summary), closure_plan: txt(g.closure_plan), status: g.status === 'resolved' || g.status === 'closed' ? 'closed' : 'open' })),
    questions: readJSONL(p('tracks/questions.jsonl')).map((q) => ({ id: q.id, q: txt(q.q), asked_by: txt(q.asked_by, 80), options: q.options || [], a: txt(q.a, 2000) })),
    personas: defaults.personas || [],
    skills: skills(),
    reports: [],
    checkins: [],
  };
}

export function workspace(args = [], cwd = ROOT) {
  const a = [...args];
  let name = null, out = null;
  while (a.length) {
    const x = a.shift();
    if (x === '--name') name = a.shift();
    else if (!out && /\.html$/i.test(x)) out = x;
    else return { ok: false, error: `Unknown argument: ${x}. Usage: fox workspace [out.html] [--name "Project"]` };
  }
  if (!fs.existsSync(TEMPLATE)) return { ok: false, error: `Workspace template not found at ${TEMPLATE}` };
  const state = buildState({ name });
  const json = JSON.stringify(state, null, 1).replaceAll('<', '\\u003c');
  const file = out ? path.resolve(cwd, out) : path.join(ROOT, 'fox-workspace.local.html');
  ensureDir(file);
  fs.writeFileSync(file, read(TEMPLATE).replace(STATE, (_, x, y) => `${x}\n${json}\n${y}`));
  return { ok: true, file: out ? file : path.relative(ROOT, file), tasks: state.beads.length, milestones: state.milestones.length,
    decisions: state.lore.length, risks: state.gaps.length, skills: state.skills.length,
    note: out ? 'The page holds your task titles and decisions. Commit or share it only if that is fine.' : 'Written to a *.local.html file, which git ignores. Open it in a browser.' };
}

// ───────────────────────── chat → repo ─────────────────────────
const LISTS = ['beads_upsert', 'milestones_upsert', 'lore_append', 'gaps_upsert', 'questions_upsert', 'questions_answer', 'skills_upsert', 'reports_append', 'schedules_upsert', 'share_private', 'share_public'];

export function parsePatch(text) {
  const fenced = text.match(/```(?:json|FOX_PATCH)?\s*([\s\S]*?)```/i);
  const raw = (fenced ? fenced[1] : text).trim();
  const start = raw.indexOf('{');
  if (start < 0) throw new Error('no JSON object found');
  const patch = JSON.parse(raw.slice(start, raw.lastIndexOf('}') + 1));
  for (const k of LISTS) if (patch[k] !== undefined && !Array.isArray(patch[k])) throw new Error(`${k} must be a list`);
  if (![...LISTS, 'current_state', 'desired_state', 'theme_set'].some((k) => patch[k] !== undefined)) throw new Error('no FOX_PATCH keys');
  return patch;
}

function upsertFile(file, items, key, clean) {
  const rows = readJSONL(file);
  for (const it of items) {
    const x = clean(it);
    const i = rows.findIndex((r) => r[key] === x[key]);
    if (i >= 0) rows[i] = { ...rows[i], ...Object.fromEntries(Object.entries(x).filter(([, v]) => v !== '' && v != null)) };
    else rows.push(x);
  }
  writeJSONL(file, rows);
}

function skillMarkdown(name, k) {
  const steps = (Array.isArray(k.steps) ? k.steps : []).map((s, i) => `${i + 1}. ${txt(s, 400)}`).join('\n');
  return `---\nname: ${name}\ndescription: ${txt(k.description, 300).replace(/\n/g, ' ')}\n---\n\n# ${name}\n\n## When to use\n${txt(k.description, 300)}\n\n## Steps\n${steps}\n`;
}

// Describe (and with apply, perform) every change. Never closes a task whose evidence gate is on,
// never overwrites an existing skill unless --force, and only writes inside the repo's FOX folders.
export function applyPatch(patch, { apply = false, force = false, origin = 'chat' } = {}) {
  const plan = [], held = [];
  const beads = readJSONL(p('.beads/issues.jsonl'));
  const now = nowISO();
  for (const b of patch.beads_upsert || []) {
    const cur = beads.find((x) => x.id === b.id);
    const status = GROUP[b.status] ? b.status : undefined;
    if (cur && status === 'closed' && cur.status !== 'closed' && (cur.acceptance_evidence_required || cur.require_test_first)) {
      held.push(`${cur.id}: needs evidence; close it with ./bin/fox close ${cur.id} --evidence …`);
      continue;
    }
    const fields = Object.fromEntries(Object.entries({ title: b.title && txt(b.title, 200), status, priority: ['high', 'normal', 'low'].includes(b.priority) ? b.priority : undefined,
      milestone: b.milestone && txt(b.milestone, 80), owner: b.owner && txt(b.owner, 80), deps: Array.isArray(b.deps) ? b.deps.map((d) => txt(d, 40)) : undefined,
      acceptance: b.check && txt(b.check, 300) }).filter(([, v]) => v !== undefined && v !== ''));
    if (cur) { Object.assign(cur, fields, { updated: now }); plan.push(`task ${cur.id}: update ${Object.keys(fields).join(', ') || 'nothing'}`); }
    else if (fields.title) {
      const id = /^bd-[a-z0-9-]{1,40}$/.test(b.id || '') ? b.id : `bd-${randomBytes(3).toString('hex')}`;
      beads.push({ id, title: fields.title, description: '', status: fields.status || 'open', deps: fields.deps || [], scout: null, priority: fields.priority || 'normal',
        assignee: null, phase: null, milestone: fields.milestone || null, slice: null, owner: fields.owner || null, acceptance_evidence_required: false,
        acceptance_evidence: null, require_test_first: false, test_evidence: null, scope: [], created: now, updated: now,
        ...(fields.acceptance ? { acceptance: fields.acceptance } : {}) });
      plan.push(`task ${id}: add "${fields.title}"`);
    }
  }
  for (const m of patch.milestones_upsert || []) plan.push(`milestone ${txt(m.id || m.title, 40)}: ${m.start || '?'} to ${m.end || m.start || '?'}`);
  for (const d of patch.lore_append || []) if (d.title) plan.push(`decision: ${txt(d.title, 120)}`);
  for (const g of patch.gaps_upsert || []) plan.push(`risk ${g.id && readJSONL(p('risk/gaps.jsonl')).some((x) => x.id === g.id) ? g.id + ': update' : ': add "' + txt(g.summary, 80) + '"'}`);
  for (const q of patch.questions_upsert || []) plan.push(`question: ${txt(q.q, 100)}`);
  for (const a of patch.questions_answer || []) plan.push(`answer ${txt(a.id, 40)}`);
  const skillNames = [];
  for (const k of patch.skills_upsert || []) {
    const name = 'fox-' + slug(String(k.name || '').replace(/^fox-/, ''));
    if (name === 'fox-') { held.push('skill with no usable name'); continue; }
    const exists = fs.existsSync(p('.agents/skills', name, 'SKILL.md'));
    if (exists && !force) { held.push(`skill ${name} exists; rerun with --force to replace it`); continue; }
    skillNames.push([name, k]);
    plan.push(`skill ${name}: ${exists ? 'replace' : 'add'}`);
  }
  for (const r of patch.reports_append || []) if (r.body) plan.push(`report: ${txt(r.title || 'Report', 80)}`);
  if (patch.theme_set) held.push('theme_set applies in the workspace page; set whitelabel.theme colours in fox.config.yaml for the repo');
  if (patch.share_private?.length || patch.share_public?.length || patch.schedules_upsert?.length) held.push('share_private, share_public and schedules_upsert apply in the workspace page, not the repo');
  if (patch.current_state) plan.push('current state');
  if (patch.desired_state) plan.push('desired state');
  if (!apply) return { ok: true, applied: false, changes: plan, held, next: plan.length ? 'Rerun with --apply to write these changes.' : 'Nothing to change.' };

  writeJSONL(p('.beads/issues.jsonl'), beads);
  if (patch.milestones_upsert?.length) upsertFile(p('tracks/milestones.jsonl'), patch.milestones_upsert, 'id', (m) => ({ id: txt(m.id || m.title, 40), title: txt(m.title, 200),
    start: /^\d{4}-\d{2}$/.test(m.start) ? m.start : '', end: /^\d{4}-\d{2}$/.test(m.end) ? m.end : '', status: ['todo', 'doing', 'done'].includes(m.status) ? m.status : '' }));
  // Every batch of decisions is recorded once in the evidence register, so lore can say where it came from.
  const decisions = (patch.lore_append || []).filter((d) => d.title);
  const evidence = decisions.length ? sourceAdd({ label: `Decisions from ${origin} ${now.slice(0, 10)}`, kind: 'design_conversation', location: txt(origin, 80),
    notes: txt(decisions.map((d) => d.title).join('; '), 1000) }) : null;
  for (const d of decisions) {
    const dir = p('lore'); fs.mkdirSync(dir, { recursive: true });
    const n = String(fs.readdirSync(dir).filter((f) => /^\d{4}-/.test(f)).length + 1).padStart(4, '0');
    fs.writeFileSync(path.join(dir, `${n}-${slug(d.title)}.md`), `# ${n}. ${txt(d.title, 200)}\n\n- **Status:** proposed\n- **Date:** ${now.slice(0, 10)}\n- **Source:** ${txt(origin, 80)}\n- **Evidence:** ${evidence.id}\n\n## Context\n\n## Decision\n\n${txt(d.decision, 4000)}\n\n## Consequences\n`);
  }
  for (const g of patch.gaps_upsert || []) {
    const existing = g.id && readJSONL(p('risk/gaps.jsonl')).find((x) => x.id === g.id);
    if (existing && (g.status === 'closed' || g.status === 'resolved')) gapResolve(g.id, 'Closed from chat');
    else if (!existing && g.summary) gapAdd({ gap: txt(g.summary), closure_plan: txt(g.closure_plan), severity: ['low', 'medium', 'high', 'critical'].includes(g.severity) ? g.severity : 'medium' });
  }
  const answers = Object.fromEntries((patch.questions_answer || []).map((a) => [a.id, txt(a.a, 2000)]));
  if (patch.questions_upsert?.length || Object.keys(answers).length) {
    upsertFile(p('tracks/questions.jsonl'), patch.questions_upsert || [], 'id', (q) => ({ id: txt(q.id, 40), q: txt(q.q), asked_by: txt(q.asked_by, 80), options: (q.options || []).map((o) => txt(o, 60)), a: '' }));
    const qs = readJSONL(p('tracks/questions.jsonl'));
    for (const q of qs) if (answers[q.id] !== undefined) q.a = answers[q.id];
    writeJSONL(p('tracks/questions.jsonl'), qs);
  }
  for (const [name, k] of skillNames) fs.writeFileSync(createSkill(name.replace(/^fox-/, '')), skillMarkdown(name, k));
  for (const r of patch.reports_append || []) {
    if (!r.body) continue;
    const f = p('reports', `${now.slice(0, 10)}-${slug(r.title || 'report') || 'report'}.md`);
    ensureDir(f); fs.writeFileSync(f, txt(r.body, 20000) + '\n');
  }
  for (const k of ['current_state', 'desired_state']) if (patch[k]) { const f = p('tracks', `${k.replace('_', '-')}.md`); ensureDir(f); fs.writeFileSync(f, txt(patch[k], 4000) + '\n'); }
  return { ok: true, applied: true, changes: plan, held, ...(evidence ? { evidence: evidence.id } : {}) };
}

export function chatImport(args = [], cwd = process.cwd()) {
  const apply = args.includes('--apply'), force = args.includes('--force');
  const src = args.find((x) => !x.startsWith('--'));
  if (!src) return { ok: false, error: 'Usage: fox chat-import <patch.json|answer.md|-> [--apply] [--force]' };
  let patch;
  try { patch = parsePatch(src === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(path.resolve(cwd, src), 'utf8')); }
  catch (e) { return { ok: false, error: `Not a FOX_PATCH: ${e.message}` }; }
  return applyPatch(patch, { apply, force });
}
