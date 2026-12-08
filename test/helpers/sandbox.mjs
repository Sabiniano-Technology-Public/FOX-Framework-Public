// Shared test helper: gives each test file its own throwaway repo root so
// file-writing tests (beads, evidence, risk, authority, sessions, lore)
// never touch this repo's real .beads/, evidence/, etc. Node's built-in
// test runner (`node --test`) runs each test *file* in its own process, so
// process.chdir() here is safe — it only affects this file's process, and
// must happen before any FOX module that computes paths at import time is
// first imported.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export function makeSandbox() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fox-test-'));
  fs.writeFileSync(path.join(dir, 'fox.config.yaml'), 'preset: test\nagile:\n  lore_review_days: 90\n');
  process.chdir(dir);
  return dir;
}
