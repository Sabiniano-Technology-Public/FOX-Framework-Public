// Change-size gate. Continuous integration only stays healthy while each unit
// is small enough to review and revert on its own, so CI fails a push or pull
// request that touches more files or lines than the limit.
import { execFileSync } from 'node:child_process';
import { p } from './lib/paths.mjs';

export const DEFAULT_MAX_FILES = 25;
export const DEFAULT_MAX_LINES = 1000;

// Branches to measure from when CI has no usable base (a new branch, or the
// first push to one, reports an all-zero "before" sha).
const DEFAULT_BRANCHES = ['origin/HEAD', 'origin/main', 'origin/master', 'main', 'master'];

// Written by `fox sync` and the Pages deploy; counting them would fail the
// gate for work that never edited them.
const GENERATED = [/^docs\/fox-state\.json$/, /^TRAILS\.md$/, /^REPO_MAP\.md$/, /^HANDOFF\.md$/, /^SPRINT_DIGEST\.md$/, /^COMMANDS\.md$/];

// `git diff --numstat` rows are "<added>\t<deleted>\t<path>", with "-" for a
// binary file.
export function summarize(numstat) {
  const rows = numstat
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split('\t'))
    .filter(([, , file]) => !GENERATED.some((re) => re.test(file)));

  let lines = 0;
  for (const [added, deleted] of rows) lines += (Number(added) || 0) + (Number(deleted) || 0);
  return { files: rows.length, lines };
}

function git(args) {
  try {
    return execFileSync('git', args, { cwd: p('.'), stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return null;
  }
}

// Where this branch left the default branch. That point, not "nothing", is what
// a first push into a new branch actually adds.
export function resolveBase({ base = '', run = git } = {}) {
  if (base && !/^0+$/.test(base)) return { base };
  for (const ref of DEFAULT_BRANCHES) {
    if (!run(['rev-parse', '--verify', '--quiet', ref])) continue;
    const mergeBase = run(['merge-base', 'HEAD', ref]);
    if (mergeBase) return { base: mergeBase, inferred_from: ref };
  }
  return { base: null };
}

function numstatAgainst(base, run) {
  return run(['diff', '--numstat', `${base}...HEAD`]);
}

export function checkSize({
  base = process.env.FOX_DIFF_BASE || '',
  maxFiles = DEFAULT_MAX_FILES,
  maxLines = DEFAULT_MAX_LINES,
  diff = null,
  run = git,
} = {}) {
  const limits = { max_files: maxFiles, max_lines: maxLines };
  let numstat = diff;
  let used = base;

  if (numstat === null) {
    const resolved = resolveBase({ base, run });
    if (!resolved.base) {
      return { ok: true, skipped: true, reason: 'no base commit and no default branch to compare with', ...limits, base: null };
    }
    used = resolved.base;
    numstat = numstatAgainst(used, run);
    if (numstat === null) {
      // The given base can disappear after a force push; measure from where
      // this branch left the default branch instead of giving up.
      const fallback = resolveBase({ base: '', run });
      if (fallback.base && fallback.base !== used) {
        used = fallback.base;
        numstat = numstatAgainst(used, run);
      }
    }
    if (numstat === null) {
      return { ok: true, skipped: true, reason: `git cannot diff against ${used}`, ...limits, base: used };
    }
  }

  const { files, lines } = summarize(numstat);
  return {
    ok: files <= maxFiles && lines <= maxLines,
    files,
    lines,
    ...limits,
    base: used || null,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = checkSize();
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.ok ? 0 : 1);
}
