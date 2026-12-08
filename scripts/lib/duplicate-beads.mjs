import fs from 'node:fs';

// `.locks/` is gitignored and purely local to one checkout — it does NOT
// coordinate claims across branches/worktrees/clones. The real backstop is
// git's own merge conflict on .beads/issues.jsonl when two branches that
// each claimed the same bead are merged. This catches the case where that
// conflict was resolved badly (kept both lines) instead of correctly.
export function findDuplicateBeadIds(beadsFilePath) {
  if (!fs.existsSync(beadsFilePath)) return [];
  const seen = new Map();
  for (const line of fs.readFileSync(beadsFilePath, 'utf8').split('\n').filter(Boolean)) {
    let rec;
    try {
      rec = JSON.parse(line);
    } catch {
      continue;
    }
    if (!rec.id) continue;
    seen.set(rec.id, (seen.get(rec.id) || 0) + 1);
  }
  return [...seen.entries()].filter(([, n]) => n > 1).map(([id]) => id);
}
