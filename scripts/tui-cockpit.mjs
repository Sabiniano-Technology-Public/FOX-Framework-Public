import { beadsList, beadsReady, scoutList } from './native-engines.mjs';
import { scoreReadiness } from './score-readiness.mjs';

const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const ORANGE = '\x1b[38;5;208m';
const CYAN = '\x1b[36m';
const DIM = '\x1b[2m';

export function renderTUI() {
  const issues = beadsList();
  const ready = beadsReady();
  const scouts = scoutList();
  const { score } = scoreReadiness();

  const lines = [];
  lines.push(`${BOLD}${ORANGE}FOX Mission Control${RESET} ${DIM}— zero-dependency terminal cockpit${RESET}`);
  lines.push('─'.repeat(60));
  lines.push(`${CYAN}Readiness:${RESET} ${score}/100    ${CYAN}Scouts:${RESET} ${scouts.length}    ${CYAN}Tasks:${RESET} ${issues.length} (${ready.length} ready)`);
  lines.push('');
  lines.push(`${BOLD}Ready to claim${RESET}`);
  if (!ready.length) lines.push(`  ${DIM}(none)${RESET}`);
  for (const i of ready.slice(0, 10)) lines.push(`  • ${i.id}  ${i.title}`);
  lines.push('');
  lines.push(`${BOLD}Active scouts${RESET}`);
  if (!scouts.length) lines.push(`  ${DIM}(none)${RESET}`);
  for (const s of scouts) lines.push(`  • ${s}`);
  lines.push('');
  lines.push(`${DIM}fox ready | fox claim <id> | fox close <id> | fox scout new <slug>${RESET}`);
  return lines.join('\n');
}
