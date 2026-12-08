import fs from 'node:fs';
import { p, readJSON } from './lib/paths.mjs';

export function runEvals() {
  const file = p('evals/golden-tasks.json');
  const tasks = readJSON(file, []);
  if (!tasks.length) return { ok: true, ran: 0, results: [], note: 'No golden tasks defined yet.' };
  // Placeholder harness: each golden task just asserts a file exists / a
  // string is present. Replace `check` logic with real assertions as you
  // add tasks that matter to your workflow.
  const results = tasks.map((t) => {
    let pass = true;
    let detail = 'ok';
    if (t.expect_file && !fs.existsSync(p(t.expect_file))) {
      pass = false;
      detail = `missing file: ${t.expect_file}`;
    }
    return { name: t.name, pass, detail };
  });
  return { ok: results.every((r) => r.pass), ran: results.length, results };
}
