import fs from 'node:fs';
import { p } from './lib/paths.mjs';

// Pack the minimum context an AI agent needs to pick up one scout: its own
// files + THE_DEN.md + REPO_MAP.md, concatenated into one portable file.
export function packContext(slug) {
  const parts = [];
  const add = (label, file) => {
    if (fs.existsSync(file)) parts.push(`\n\n# === ${label} ===\n\n` + fs.readFileSync(file, 'utf8'));
  };
  add('THE_DEN.md', p('THE_DEN.md'));
  add('REPO_MAP.md', p('REPO_MAP.md'));
  add(`scouts/${slug}/proposal.md`, p('scouts', slug, 'proposal.md'));
  add(`scouts/${slug}/design.md`, p('scouts', slug, 'design.md'));
  add(`scouts/${slug}/tasks.md`, p('scouts', slug, 'tasks.md'));
  const out = p('checkpoints', `${slug}.pack.md`);
  fs.mkdirSync(p('checkpoints'), { recursive: true });
  fs.writeFileSync(out, parts.join('\n'));
  return out;
}
