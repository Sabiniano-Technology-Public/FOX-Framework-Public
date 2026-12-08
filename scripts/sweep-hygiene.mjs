import fs from 'node:fs';
import { p } from './lib/paths.mjs';
import { listLocks } from './task-lock.mjs';
import { listStaleLore } from './lib/lore-review.mjs';

// Weekly hygiene sweep: clear expired locks, flag banned licenses mentioned
// in tracked files, flag scouts with no activity, flag stale lore records.
export function sweepHygiene(cfg) {
  const findings = [];

  const maxLoreDays = cfg?.agile?.lore_review_days || 90;
  for (const stale of listStaleLore({ maxDays: maxLoreDays })) {
    const age = stale.ageDays === null ? 'undated' : `${stale.ageDays}d old`;
    findings.push(`Lore record ${stale.id} ("${stale.title}") is stale (${age}, no review recorded) — run ./bin/fox lore review ${stale.id} if it still holds.`);
  }

  for (const lock of listLocks()) {
    if (lock.expired) {
      fs.rmSync(p('.locks', `${lock.task_id}.json`), { force: true });
      findings.push(`Cleared expired lock on ${lock.task_id} (was held by ${lock.owner})`);
    }
  }

  const banned = cfg?.licensing?.banned || [];
  if (banned.length) {
    const hay = ['package.json', 'LICENSE'].map((f) => p(f)).filter(fs.existsSync).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
    for (const lic of banned) {
      if (hay.includes(lic)) findings.push(`Possible banned license reference found: ${lic}`);
    }
  }

  return { ok: true, findings };
}
