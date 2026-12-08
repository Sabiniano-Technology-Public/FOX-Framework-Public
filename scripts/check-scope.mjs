// Checks a set of changed files against the scope of whichever in-progress,
// scoped beads are claimed by the current user. Callable from the CLI
// (`./bin/fox scope check`) and from the pre-commit git hook
// (scripts/hooks/enforce-task-scope.sh).
import { execSync } from 'node:child_process';
import { beadsList } from './native-engines.mjs';
import { findOutOfScopeFiles } from './lib/scope.mjs';
import { p } from './lib/paths.mjs';

function stagedFiles() {
  try {
    return execSync('git diff --cached --name-only', { cwd: p('.') })
      .toString()
      .trim()
      .split('\n')
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function checkScope({ files = null, assignee = process.env.USER || 'agent' } = {}) {
  const changed = files || stagedFiles();
  const scopedBeads = beadsList().filter(
    (b) => b.status === 'in_progress' && b.assignee === assignee && Array.isArray(b.scope) && b.scope.length > 0
  );
  const outOfScope = findOutOfScopeFiles(changed, scopedBeads);
  return {
    ok: outOfScope.length === 0,
    scopedBeads: scopedBeads.map((b) => ({ id: b.id, title: b.title, scope: b.scope })),
    outOfScope,
  };
}

// CLI entry point for the git hook (`node scripts/check-scope.mjs`).
if (import.meta.url === `file://${process.argv[1]}`) {
  const result = checkScope({});
  if (!result.ok) {
    console.error('[fox] Files staged outside every claimed bead\'s declared scope:');
    for (const f of result.outOfScope) console.error(`  - ${f}`);
    console.error('[fox] Either narrow the commit, widen the bead\'s --scope, or set FOX_ALLOW_OUT_OF_SCOPE=1.');
    if (!process.env.FOX_ALLOW_OUT_OF_SCOPE) process.exit(1);
  }
  process.exit(0);
}
