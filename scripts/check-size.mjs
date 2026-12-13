// Change-size gate. Continuous integration only stays healthy while each unit
// is small enough to review and revert on its own, so CI fails a push or pull
// request that touches more files or lines than the limit.
import { execFileSync } from 'node:child_process';
import { p } from './lib/paths.mjs';

export const DEFAULT_MAX_FILES = 25;
export const DEFAULT_MAX_LINES = 1000;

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

function gitNumstat(base) {
  try {
    return execFileSync('git', ['diff', '--numstat', `${base}...HEAD`], {
      cwd: p('.'),
      stdio: ['ignore', 'pipe', 'ignore'],
    }).toString();
  } catch {
    return null;
  }
}

export function checkSize({
  base = process.env.FOX_DIFF_BASE || '',
  maxFiles = DEFAULT_MAX_FILES,
  maxLines = DEFAULT_MAX_LINES,
  diff = null,
} = {}) {
  if (!base || /^0+$/.test(base)) {
    return {
      ok: true,
      skipped: true,
      reason: 'no base commit to diff against — pass --base or set FOX_DIFF_BASE',
      max_files: maxFiles,
      max_lines: maxLines,
    };
  }

  const numstat = diff === null ? gitNumstat(base) : diff;
  if (numstat === null) {
    return { ok: true, skipped: true, reason: `git cannot diff against ${base}`, max_files: maxFiles, max_lines: maxLines };
  }

  const { files, lines } = summarize(numstat);
  return {
    ok: files <= maxFiles && lines <= maxLines,
    files,
    lines,
    max_files: maxFiles,
    max_lines: maxLines,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = checkSize();
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.ok ? 0 : 1);
}
