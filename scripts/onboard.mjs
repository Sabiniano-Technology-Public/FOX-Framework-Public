// Terminal versions of the chat onboarding and check-in loops. Both write through the same safe patch path
// as `fox chat-import`, so the repo, the workspace page and chat stay in one format.
//   fox onboard [--answers file.json] [--name X --goal X ...]   set up or update tracks/project.md and friends
//   fox checkin [--done ids] [--started ids] [--blocked ids] [--ask "Q;Q"] [--decide "Title: why;..."] [--note X]
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { p, readJSONL, appendJSONL, ensureDir, nowISO } from './lib/paths.mjs';
import { applyPatch } from './workspace.mjs';

const FIELDS = [
  ['name', 'Project name'],
  ['goal', 'What are we trying to achieve, in one sentence?'],
  ['users', 'Who uses the result?'],
  ['decider', 'Who decides?'],
  ['deadline', 'When does it need to work? Is that date fixed?'],
  ['constraints', 'What must we not do (budget, tools, data rules)?'],
  ['success', 'How will we know it worked?'],
  ['current', 'Current state: how do things work today?'],
  ['desired', 'Desired state: how should they work when we are done?'],
  ['milestones', 'Milestones as "Name YYYY-MM..YYYY-MM", separated by ";" (optional)'],
];
const LABELS = { goal: 'Goal', users: 'Users', decider: 'Decides', deadline: 'Deadline', constraints: 'Constraints', success: 'Success looks like' };

function flags(args) {
  const out = {}, a = [...args];
  while (a.length) {
    const k = a.shift();
    if (!k.startsWith('--')) throw new Error(`Unexpected argument: ${k}`);
    out[k.slice(2)] = a[0] && !a[0].startsWith('--') ? a.shift() : true;
  }
  return out;
}

export function readProject() {
  const md = fs.existsSync(p('tracks/project.md')) ? fs.readFileSync(p('tracks/project.md'), 'utf8') : '';
  const got = { name: (md.match(/^# (.+)$/m) || [])[1] || '' };
  for (const [k, label] of Object.entries(LABELS)) got[k] = (md.match(new RegExp(`^- \\*\\*${label}:\\*\\* (.*)$`, 'm')) || [])[1] || '';
  const read = (f) => (fs.existsSync(p('tracks', f)) ? fs.readFileSync(p('tracks', f), 'utf8').trim() : '');
  got.current = read('current-state.md');
  got.desired = read('desired-state.md');
  return got;
}

export function parseMilestones(text) {
  return String(text || '').split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
    const m = x.match(/^(.*?)\s+(\d{4}-\d{2})(?:\.\.(\d{4}-\d{2}))?$/);
    const title = (m ? m[1] : x).trim();
    return { id: title, title, start: m ? m[2] : '', end: m ? m[3] || m[2] : '' };
  });
}

async function ask(questions, defaults) {
  if (!process.stdin.isTTY) return {};
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const out = {};
  try {
    for (const [k, q] of questions) {
      const d = defaults[k] ? ` [${String(defaults[k]).slice(0, 60)}]` : '';
      const a = (await rl.question(`${q}${d}\n> `)).trim();
      if (a) out[k] = a;
    }
  } finally { rl.close(); }
  return out;
}

export async function onboard(args = [], cwd = process.cwd()) {
  let given;
  try { given = flags(args); } catch (e) { return { ok: false, error: e.message }; }
  if (given.answers) given = { ...JSON.parse(fs.readFileSync(path.resolve(cwd, given.answers), 'utf8')), ...given };
  const before = readProject();
  const interactive = !FIELDS.some(([k]) => typeof given[k] === 'string');
  const answers = { ...before, ...(interactive ? await ask(FIELDS, before) : {}), ...Object.fromEntries(Object.entries(given).filter(([, v]) => typeof v === 'string')) };
  if (!answers.name) answers.name = path.basename(p('.'));
  const lines = [`# ${answers.name}`, '', ...Object.entries(LABELS).map(([k, label]) => `- **${label}:** ${answers[k] || ''}`), '',
    '_Written by `fox onboard`. Edit freely; `fox onboard` reads it back as defaults._', ''];
  const file = p('tracks/project.md');
  ensureDir(file);
  fs.writeFileSync(file, lines.join('\n'));
  const missing = FIELDS.filter(([k]) => k in LABELS && !answers[k]);
  const result = applyPatch({
    current_state: answers.current, desired_state: answers.desired,
    milestones_upsert: parseMilestones(answers.milestones),
    questions_upsert: missing.map(([k, q]) => ({ id: `ON-${k}`, q, asked_by: 'fox onboard' })),
  }, { apply: true, origin: 'onboarding' });
  return { ok: true, file: 'tracks/project.md', changes: result.changes, open_questions: missing.map(([, q]) => q),
    next: 'Add tasks with ./bin/fox bead-new, run ./bin/fox workspace to see it all on one page, and ./bin/fox checkin as you go.' };
}

export async function checkin(args = []) {
  let given;
  try { given = flags(args); } catch (e) { return { ok: false, error: e.message }; }
  const beads = readJSONL(p('.beads/issues.jsonl'));
  const active = beads.filter((b) => ['in_progress', 'blocked', 'open', 'ready'].includes(b.status));
  if (!Object.keys(given).length && process.stdin.isTTY) {
    console.log(active.slice(0, 20).map((b) => `  ${b.id}  [${b.status}]  ${b.title}`).join('\n') || '  (no open tasks)');
    Object.assign(given, await ask([
      ['done', 'Finished (task ids, comma-separated)'], ['started', 'Started'], ['blocked', 'Blocked'],
      ['decide', 'Decisions made, as "Title: why" separated by ";"'], ['ask', 'Decisions still needed, separated by ";"'], ['note', 'Anything else?'],
    ], {}));
  }
  const ids = (v) => String(v || '').split(',').map((x) => x.trim()).filter(Boolean);
  const unknown = [...ids(given.done), ...ids(given.started), ...ids(given.blocked)].filter((id) => !beads.some((b) => b.id === id));
  if (unknown.length) return { ok: false, error: `Unknown task ids: ${unknown.join(', ')}` };
  const at = nowISO();
  const patch = {
    beads_upsert: [...ids(given.done).map((id) => ({ id, status: 'closed' })), ...ids(given.started).map((id) => ({ id, status: 'in_progress' })),
      ...ids(given.blocked).map((id) => ({ id, status: 'blocked' }))],
    lore_append: String(given.decide || '').split(';').map((x) => x.trim()).filter(Boolean).map((x) => {
      const [title, ...why] = x.split(':'); return { title: title.trim(), decision: why.join(':').trim() };
    }),
    questions_upsert: String(given.ask || '').split(';').map((x) => x.trim()).filter(Boolean).map((q, i) => ({ id: `CI-${at.slice(0, 10)}-${i + 1}`, q, asked_by: 'check-in' })),
  };
  const result = applyPatch(patch, { apply: true, origin: 'check-in' });
  const record = { at, done: ids(given.done), started: ids(given.started), blocked: ids(given.blocked), note: typeof given.note === 'string' ? given.note : '', held: result.held };
  appendJSONL(p('tracks/checkins.jsonl'), record);
  return { ok: true, changes: result.changes, held: result.held, logged: 'tracks/checkins.jsonl',
    next: `See what changed: ./bin/fox report update --since ${(readJSONL(p('tracks/checkins.jsonl')).at(-2)?.at || at).slice(0, 10)}` };
}
