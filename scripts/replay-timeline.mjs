import { p, readJSONL } from './lib/paths.mjs';
import fs from 'node:fs';

export function replayTimeline(scoutId) {
  const log = readJSONL(p('checkpoints', `${scoutId}.jsonl`));
  if (!log.length) return `No checkpoint history for ${scoutId}.`;
  return log
    .map((e) => `${e.ts}  [${e.status.toUpperCase()}]  ${e.step_id}${e.git_sha ? ` @ ${e.git_sha}` : ''}${e.model ? ` (${e.model}, ${e.tokens} tok)` : ''}`)
    .join('\n');
}

export function replayAll() {
  const dir = p('checkpoints');
  if (!fs.existsSync(dir)) return 'No checkpoints yet.';
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl'));
  return files.map((f) => `## ${f.replace(/\.jsonl$/, '')}\n` + replayTimeline(f.replace(/\.jsonl$/, ''))).join('\n\n');
}
