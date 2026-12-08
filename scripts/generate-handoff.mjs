import { execSync } from 'node:child_process';
import { p, nowISO, writeIfChanged } from './lib/paths.mjs';
import { beadsList, beadsReady, scoutList } from './native-engines.mjs';
import { listLocks } from './task-lock.mjs';
import { discrepancyList } from './lib/evidence.mjs';
import { gapList } from './lib/risk.mjs';

function gitSha() {
  try {
    return execSync('git rev-parse --short HEAD', { cwd: p('.') }).toString().trim();
  } catch {
    return 'unknown';
  }
}

export function generateHandoff() {
  const issues = beadsList();
  const ready = beadsReady();
  const inProgress = issues.filter((i) => i.status === 'in_progress');
  const scouts = scoutList();
  const locks = listLocks().filter((l) => !l.expired);
  const openDiscrepancies = discrepancyList({ status: 'open' });
  const openGaps = gapList({ status: 'open' });
  const awaitingEvidence = issues.filter(
    (i) => i.acceptance_evidence_required && i.status !== 'closed'
  );
  const awaitingTest = issues.filter((i) => i.require_test_first && i.status !== 'closed');

  const lines = [
    `# HANDOFF — ${nowISO()}`,
    '',
    `Git: ${gitSha()}`,
    `Open scouts: ${scouts.length ? scouts.join(', ') : 'none'}`,
    '',
    `## Ready tasks (${ready.length})`,
    ...(ready.length ? ready.slice(0, 5).map((i) => `- \`${i.id}\` ${i.title}`) : ['_None ready._']),
    ready.length > 5 ? `- _...and ${ready.length - 5} more — \`fox ready\` for the full list._` : null,
    '',
    `In progress (${inProgress.length}): ${inProgress.map((i) => `${i.id}@${i.assignee}`).join(', ') || 'none'}`,
    `Active locks: ${locks.map((l) => `${l.task_id}(${l.owner})`).join(', ') || 'none'}`,
    `Open discrepancies (${openDiscrepancies.length}): ${openDiscrepancies.map((d) => d.id).join(', ') || 'none'}`,
    `Open risk/gaps (${openGaps.length}): ${openGaps.map((g) => `${g.id}[${g.severity}]`).join(', ') || 'none'}`,
    `Awaiting acceptance evidence (${awaitingEvidence.length}): ${awaitingEvidence.map((i) => i.id).join(', ') || 'none'}`,
    `Awaiting test-first evidence (${awaitingTest.length}): ${awaitingTest.map((i) => i.id).join(', ') || 'none'}`,
    '',
    '> Run `./bin/fox doctor` to re-verify environment, `./bin/fox ready` to see unblocked work,',
    '> `./bin/fox gap list --status open` and `./bin/fox discrepancy list --status open` to see what still needs resolving.',
    '',
  ].filter((l) => l !== null);
  writeIfChanged(p('HANDOFF.md'), lines.join('\n'));
  return p('HANDOFF.md');
}
