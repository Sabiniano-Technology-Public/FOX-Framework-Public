import fs from 'node:fs';
import { p } from './paths.mjs';
import { parseYAML, stringifyYAML } from './yaml.mjs';

const CONFIG_PATH = p('fox.config.yaml');

// A repository created with `fox init` deliberately has no fox.config.yaml —
// the four files it creates are the whole point. Every command that reads
// policy therefore falls back to these defaults instead of failing, and
// `fox customize` writes a real file once the repository needs to change them.
export const DEFAULT_CONFIG = {
  ui_mode: 'starter',
  preset: 'solo-indie',
  forge: 'auto',
  licensing: {
    allowed: ['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC'],
    banned: ['AGPL-3.0', 'SSPL', 'BSL'],
  },
  agile: {
    sprint_length_days: 14,
    default_token_budget: 2000000,
    default_usd_budget: 25,
    degrade_threshold_pct: 80,
    lore_review_days: 90,
  },
  pages: { enabled: false, allow_github_api_writes: false, redact_burrow_paths: true },
  agents: { enabled: ['claude-code', 'codex', 'gemini-cli', 'opencode', 'cursor'] },
};

export function loadConfig() {
  if (!fs.existsSync(CONFIG_PATH)) return structuredClone(DEFAULT_CONFIG);
  const text = fs.readFileSync(CONFIG_PATH, 'utf8');
  return parseYAML(text);
}

export function saveConfig(cfg) {
  const header =
    '# ─────────────────────────────────────────────────────────────────────────\n' +
    '# FOX (Focus Orchestration & eXecution) — single source of truth.\n' +
    '# Edit this file by hand, or run `./bin/fox customize` for a guided wizard.\n' +
    '# ─────────────────────────────────────────────────────────────────────────\n\n';
  fs.writeFileSync(CONFIG_PATH, header + stringifyYAML(cfg));
}
