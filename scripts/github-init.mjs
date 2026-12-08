import { spawnSync } from 'node:child_process';

function hasGh() {
  return spawnSync('gh', ['--version']).status === 0;
}

export function githubInit({ markTemplate = true } = {}) {
  if (!hasGh()) {
    return { ok: false, note: 'GitHub CLI (gh) not found — skipping automated repo setup. Configure manually in repo Settings.' };
  }
  const view = spawnSync('gh', ['repo', 'view', '--json', 'isPrivate,name'], { encoding: 'utf8' });
  if (view.status !== 0) {
    return { ok: false, note: 'Not inside a repo gh recognizes, or not authenticated. Run `gh auth login` first.' };
  }
  let info = {};
  try {
    info = JSON.parse(view.stdout);
  } catch {
    /* ignore */
  }
  const warnings = [];
  if (info.isPrivate) {
    warnings.push('Repo is private — enabling GitHub Pages would expose docs/ publicly even on a private repo. Leaving pages.enabled as configured in fox.config.yaml.');
  }
  if (markTemplate) {
    spawnSync('gh', ['repo', 'edit', '--template'], { stdio: 'ignore' });
  }
  return { ok: true, isPrivate: info.isPrivate, warnings };
}
