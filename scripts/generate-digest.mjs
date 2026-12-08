import fs from 'node:fs';
import { p, nowISO, writeIfChanged } from './lib/paths.mjs';
import { beadsList, scoutList } from './native-engines.mjs';
import { scoreReadiness } from './score-readiness.mjs';

export function generateDigest() {
  const issues = beadsList();
  const closed = issues.filter((i) => i.status === 'closed');
  const scouts = scoutList();
  const { score } = scoreReadiness();

  const lines = [
    `# Sprint Digest — ${nowISO().slice(0, 10)}`,
    '',
    `**AI-Readiness score:** ${score}/100`,
    '',
    `## Completed (${closed.length})`,
    ...(closed.length ? closed.map((i) => `- ${i.title} (\`${i.id}\`)`) : ['_Nothing closed yet._']),
    '',
    `## In Flight (${scouts.length})`,
    ...(scouts.length ? scouts.map((s) => `- ${s}`) : ['_No active scouts._']),
    '',
  ];
  writeIfChanged(p('SPRINT_DIGEST.md'), lines.join('\n'));
  return p('SPRINT_DIGEST.md');
}
