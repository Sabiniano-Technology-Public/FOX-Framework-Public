// Per-agent narrative session logs — modeled on ts365-one-pilot's
// claude-individual/session-*.md and chatgpt-work/ logs: a dated, readable
// narrative of what an agent actually did in a session (not just the task
// graph's status fields), with secrets scrubbed before it ever hits disk.
//
// This is deliberately separate from HANDOFF.md: HANDOFF.md is a generated
// snapshot of current state; a session log is an append-only narrative
// history, one file per agent per day, meant to be read later to
// reconstruct *what happened and why*, the way a human op's journal would.
import fs from 'node:fs';
import { p, ensureDir, nowISO } from './lib/paths.mjs';
import { scrub } from './lib/redact.mjs';

export function logSession({ agent, summary, stillToDo = [], scout = null }) {
  if (!agent) throw new Error('logSession requires an agent name');
  if (!summary) throw new Error('logSession requires a summary');
  const date = nowISO().slice(0, 10);
  const file = p('sessions', agent, `${date}.md`);
  ensureDir(file);

  const scrubbedSummary = scrub(summary);
  const todoBlock = stillToDo.length
    ? `\n## Still to do\n\n${stillToDo.map((t) => `- [ ] ${scrub(t)}`).join('\n')}\n`
    : '';

  const entry = `\n---\n\n### ${nowISO()}${scout ? ` — scout: ${scout}` : ''}\n\n${scrubbedSummary}\n${todoBlock}`;

  if (!fs.existsSync(file)) {
    fs.writeFileSync(
      file,
      `# Session log — ${agent} — ${date}\n\n_No passwords or secrets are recorded here. Anything resembling one is` +
        ` replaced with [REDACTED] on write; real credentials belong in a secrets manager, never in this file._\n${entry}`
    );
  } else {
    fs.appendFileSync(file, entry);
  }
  return file;
}

export function listSessions(agent = null) {
  const base = p('sessions');
  if (!fs.existsSync(base)) return [];
  const agents = agent ? [agent] : fs.readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const out = [];
  for (const a of agents) {
    const dir = p('sessions', a);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (f.endsWith('.md')) out.push({ agent: a, date: f.replace('.md', ''), path: p('sessions', a, f) });
    }
  }
  return out.sort((a, b) => (a.date < b.date ? 1 : -1));
}
