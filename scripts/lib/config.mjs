import fs from 'node:fs';
import { p } from './paths.mjs';
import { parseYAML, stringifyYAML } from './yaml.mjs';

const CONFIG_PATH = p('fox.config.yaml');

export function loadConfig() {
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
