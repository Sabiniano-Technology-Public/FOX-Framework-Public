import { spawnSync } from 'node:child_process';

function has(cmd) {
  return spawnSync(cmd, ['--version']).status === 0;
}

const FORGE_CLI = {
  github: 'gh',
  forgejo: 'tea',
  gitea: 'tea',
  'azure-devops': 'az',
};

export function forgeSync(forge = 'auto') {
  if (forge === 'auto') {
    for (const [name, cli] of Object.entries(FORGE_CLI)) {
      if (has(cli)) return { ok: true, forge: name, cli };
    }
    return { ok: false, note: 'No forge CLI (gh/tea/az) found — falling back to plain-Markdown burrows/ sync only.' };
  }
  const cli = FORGE_CLI[forge];
  if (!cli || !has(cli)) {
    return { ok: false, note: `CLI for ${forge} (${cli || 'unknown'}) not found. Falling back to Markdown.` };
  }
  return { ok: true, forge, cli };
}
