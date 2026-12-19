// Reports and chat bundles built from the repo registers, the same way the workspace page builds them.
//   fox report [status|update] [--since YYYY-MM-DD] [--out file.md]   print or write a report
//   fox chat-pack [dir]                                               CHAT_SYSTEM.md + KNOWLEDGE_SNAPSHOT.md for chat apps
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, readJSONL, p } from './lib/paths.mjs';
import { buildState } from './workspace.mjs';

const GROUP = { open: 'todo', ready: 'todo', planned: 'todo', in_progress: 'doing', in_review: 'doing', blocked: 'stuck', hold: 'stuck', closed: 'done' };
const day = (s) => String(s || '').slice(0, 10);
const list = (xs, f) => (xs.length ? xs.map((x) => `- ${f(x)}`).join('\n') : '- none');
const who = (b) => b.title + (b.owner ? ` (${b.owner})` : '');

function ready(state) {
  const done = new Set(state.beads.filter((b) => b.status === 'closed').map((b) => b.id));
  return state.beads.filter((b) => GROUP[b.status] === 'todo' && b.deps.every((d) => done.has(d)));
}

export function statusReport(state, date = new Date().toISOString().slice(0, 10)) {
  const by = (g) => state.beads.filter((b) => GROUP[b.status] === g);
  const gaps = state.gaps.filter((g) => g.status !== 'closed');
  const headline = by('stuck').length || gaps.some((g) => g.severity === 'high') ? 'At risk' : 'On track';
  return [`# ${state.project.name}: status ${date}`, '',
    `**${headline}.** ${by('done').length} of ${state.beads.length} tasks done, ${by('doing').length} in progress, ${by('stuck').length} blocked.`, '',
    '## In progress', list(by('doing'), who), '', '## Blocked', list(by('stuck'), who), '', '## Next up', list(ready(state).slice(0, 5), who), '',
    '## Milestones', list(state.milestones, (m) => `${m.title}: ${m.status}`), '',
    '## Risks', list(gaps, (g) => `[${g.severity}] ${g.summary}${g.closure_plan ? ` → ${g.closure_plan}` : ''}`), '',
    '## Decisions needed', list(state.questions.filter((q) => !q.a), (q) => q.q), '',
    '## Recent decisions', list(state.lore.slice(-3), (d) => `${d.title}${d.decision ? `: ${d.decision}` : ''}`), ''].join('\n');
}

// "What changed since" uses each task's own created/updated time, so it needs the raw register, not the page view.
export function updateReport(state, since) {
  const raw = Object.fromEntries(readJSONL(p('.beads/issues.jsonl')).map((b) => [b.id, b]));
  const changed = state.beads.filter((b) => day(raw[b.id]?.updated) >= since);
  const gaps = readJSONL(p('risk/gaps.jsonl')).filter((g) => day(g.updated || g.created) >= since);
  return [`# ${state.project.name}: update since ${since}`, '',
    '## Finished', list(changed.filter((b) => GROUP[b.status] === 'done'), who), '',
    '## Started or moved', list(changed.filter((b) => GROUP[b.status] === 'doing'), who), '',
    '## Newly blocked', list(changed.filter((b) => GROUP[b.status] === 'stuck'), who), '',
    '## New tasks', list(state.beads.filter((b) => day(raw[b.id]?.created) >= since), who), '',
    '## Decisions made', list(state.lore.filter((d) => d.date >= since), (d) => d.title), '',
    '## Risks opened or closed', list(gaps, (g) => `[${g.status}] ${g.gap}`), '',
    '## Next up', list(ready(state).slice(0, 5), who), '',
    '## Needs a decision', list(state.questions.filter((q) => !q.a), (q) => q.q), ''].join('\n');
}

export function report(args = [], cwd = ROOT) {
  const a = [...args];
  let kind = 'status', since = null, out = null;
  while (a.length) {
    const x = a.shift();
    if (x === 'status' || x === 'update') kind = x;
    else if (x === '--since') since = a.shift();
    else if (x === '--out') out = a.shift();
    else return { ok: false, error: `Unknown argument: ${x}. Usage: fox report [status|update] [--since YYYY-MM-DD] [--out file.md]` };
  }
  since ??= new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(since)) return { ok: false, error: '--since must be YYYY-MM-DD' };
  if (out && !/\.md$/i.test(out)) return { ok: false, error: '--out must be a .md file' };
  const state = buildState();
  const text = kind === 'update' ? updateReport(state, since) : statusReport(state);
  if (!out) return { ok: true, kind, report: text };
  const file = path.resolve(cwd, out);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return { ok: true, kind, file };
}

// One file of instructions (start prompt + every chat skill) and one file of project knowledge,
// for Claude Projects, ChatGPT custom GPTs or Projects, Gemini Gems and Copilot agents.
export function chatPack(args = [], cwd = ROOT) {
  const dir = path.resolve(cwd, args[0] || 'chat-pack.local');
  const chat = fileURLToPath(new URL('../chat/', import.meta.url));
  if (!fs.existsSync(chat)) return { ok: false, error: `chat/ not found at ${chat}` };
  const start = fs.readFileSync(path.join(chat, 'START.md'), 'utf8');
  const prompt = start.split('```text\n')[1]?.split('```')[0];
  if (!prompt) return { ok: false, error: 'chat/START.md has no start prompt block' };
  const skills = fs.readdirSync(path.join(chat, 'skills')).sort().map((n) => fs.readFileSync(path.join(chat, 'skills', n, 'SKILL.md'), 'utf8').trim());
  const state = buildState();
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'CHAT_SYSTEM.md'),
    `# ${state.brand.product} chat instructions\n\n${state.brand.tagline ? state.brand.tagline + '\n\n' : ''}Paste this file into your AI app's instructions (Claude Project, ChatGPT Project or custom GPT, Gemini Gem, Copilot agent).\n\n## Start prompt\n\n${prompt}\n## Skills\n\nUse the skill whose description fits the request.\n\n${skills.join('\n\n---\n\n')}\n`);
  fs.writeFileSync(path.join(dir, 'KNOWLEDGE_SNAPSHOT.md'),
    `${statusReport(state)}\n## All tasks\n\n${list(state.beads, (b) => `${b.id} [${b.status}] ${who(b)}${b.milestone ? ` · ${b.milestone}` : ''}${b.deps.length ? ` · needs ${b.deps.join(', ')}` : ''}`)}\n\n` +
    `## Decisions\n\n${list(state.lore, (d) => `${d.date} ${d.title}${d.decision ? `: ${d.decision}` : ''}`)}\n\n## Skills in this repo\n\n${list(state.skills, (k) => `${k.name}: ${k.description}`)}\n`);
  return { ok: true, dir: path.relative(cwd, dir) || '.', files: ['CHAT_SYSTEM.md', 'KNOWLEDGE_SNAPSHOT.md'], skills: skills.length,
    note: 'Add CHAT_SYSTEM.md as instructions and KNOWLEDGE_SNAPSHOT.md as knowledge. The snapshot holds task titles and decisions.' };
}
