import fs from 'node:fs';
import { p } from './lib/paths.mjs';
import { loadConfig, saveConfig } from './lib/config.mjs';
import { syncConstitution } from './native-engines.mjs';
import { writeCommandsDoc } from './introspect-repo.mjs';
import { installHooks } from './install-hooks.mjs';

const AI_CONFIG_WRITERS = {
  'claude-code': () => {
    fs.mkdirSync(p('.claude/commands'), { recursive: true });
  },
  codex: () => fs.mkdirSync(p('.codex'), { recursive: true }),
  'gemini-cli': () => fs.mkdirSync(p('.gemini/commands/fox'), { recursive: true }),
  opencode: () => fs.mkdirSync(p('.opencode/command'), { recursive: true }),
  cursor: () => fs.mkdirSync(p('.cursor'), { recursive: true }),
};

export function customize(overrides = {}) {
  const cfg = loadConfig();
  Object.assign(cfg, overrides);
  saveConfig(cfg);

  for (const agent of cfg.agents?.enabled || []) {
    AI_CONFIG_WRITERS[agent]?.();
  }
  syncConstitution();
  writeCommandsDoc();
  // Auto-install FOX's git hooks (idempotent; backs up + chains any
  // existing non-FOX hook rather than overwriting it). Opt out with
  // FOX_SKIP_HOOKS=1.
  if (!process.env.FOX_SKIP_HOOKS) installHooks();

  return cfg;
}
