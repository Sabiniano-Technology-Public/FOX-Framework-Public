// FOX test runner — a thin wrapper over Node's built-in test runner
// (`node --test`), so the suite needs zero dependencies, same as the rest
// of FOX. Each test file runs in its own process (Node's default), which
// is what lets test/helpers/sandbox.mjs give every file an isolated
// throwaway repo root.
//
//   ./bin/fox test                 run the whole suite
//   ./bin/fox test --coverage      also print a line/branch coverage report
//   ./bin/fox test --watch         re-run on file changes
//   ./bin/fox test scope           run only test files whose name contains "scope"
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { p } from './lib/paths.mjs';

// In the FOX source repo the suite lives in test/. In a repo that adopted FOX
// via `fox bootstrap`, FOX's vendored suite lives in test/fox/ (so it never
// mixes with the project's own tests) and that's what `fox test` runs.
export function testDir() {
  return fs.existsSync(p('test', 'fox')) ? p('test', 'fox') : p('test');
}

export function listTestFiles(filter = null) {
  const dir = testDir();
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.test.mjs'))
    .filter((f) => !filter || f.includes(filter))
    .map((f) => path.join(dir, f));
}

export function runTests({ filter = null, coverage = false, watch = false } = {}) {
  const files = listTestFiles(filter);
  if (files.length === 0) {
    console.error(`[fox] No test files found${filter ? ` matching "${filter}"` : ''} under test/.`);
    return { exitCode: 1, files: 0 };
  }
  const args = ['--test'];
  if (coverage) args.push('--experimental-test-coverage');
  if (watch) args.push('--watch');
  args.push(...files);
  const result = spawnSync(process.execPath, args, { cwd: p('.'), stdio: 'inherit' });
  return { exitCode: result.status ?? 1, files: files.length };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  const filter = argv.find((a) => !a.startsWith('--')) || null;
  const { exitCode } = runTests({ filter, coverage: argv.includes('--coverage'), watch: argv.includes('--watch') });
  process.exit(exitCode);
}
