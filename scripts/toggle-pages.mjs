import { loadConfig, saveConfig } from './lib/config.mjs';

export function togglePages(state) {
  const cfg = loadConfig();
  cfg.pages = cfg.pages || {};
  if (state === 'on') cfg.pages.enabled = true;
  else if (state === 'off') cfg.pages.enabled = false;
  saveConfig(cfg);
  return cfg.pages.enabled;
}

export function pagesStatus() {
  const cfg = loadConfig();
  return !!cfg.pages?.enabled;
}
