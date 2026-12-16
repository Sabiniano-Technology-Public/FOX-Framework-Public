// Compare a reviewer's plan with a runner's report. No candidate code is run.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { p } from './lib/paths.mjs';
import { matchesScope } from './lib/scope.mjs';

const hold = reason => ({ ok: false, status: 'HOLD', reason });
const digest = s => typeof s === 'string' && /^[0-9a-f]{64}$/.test(s);
const name = s => typeof s === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(s);
const decode = bytes => new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);

// JSON.parse silently keeps the last of duplicate keys. Check the number of
// member names in the source against the members that survived parsing.
function parse(text) {
  let count = 0;
  const data = JSON.parse(text, (_, value) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) count += Object.keys(value).length;
    return value;
  });
  if (count !== (text.match(/"(?:[^"\\]|\\.)*"\s*:/g) || []).length) throw Error();
  return data;
}

async function readReport(stream) {
  if (stream.isTTY) throw Error();
  const chunks = [];
  let size = 0;
  const timer = setTimeout(() => stream.destroy(new Error('incomplete report')), 5000);
  try {
    for await (const chunk of stream) {
      size += Buffer.byteLength(chunk);
      if (size > 16384) throw Error();
      chunks.push(Buffer.from(chunk));
    }
    return parse(decode(Buffer.concat(chunks)));
  } finally {
    clearTimeout(timer);
  }
}

const isolation = {
  network: false, credentials: false, readOnlySource: true,
  disposable: true, privileged: false, bounded: true,
};
function exact(obj, fields) {
  return obj && typeof obj === 'object' && !Array.isArray(obj) &&
    Object.keys(obj).length === fields.length && fields.every(key => Object.hasOwn(obj, key));
}

function review(report, pin) {
  if (!exact(report, ['pin', 'expected', 'isolation', 'negativeControl', 'runs']) ||
      report.pin !== pin || !digest(report.expected)) return hold('Supply the exact report for this plan.');
  if (!exact(report.isolation, Object.keys(isolation)) ||
      Object.keys(isolation).some(key => report.isolation[key] !== isolation[key]))
    return hold('Verify all isolation controls before running the candidate.');
  if (report.negativeControl !== 'rejected') return hold('Check why the negative control was not rejected.');
  const runs = report.runs;
  if (!Array.isArray(runs) || runs.length !== 3 || !runs.every((run, i) =>
    exact(run, ['id', 'sequence', 'status', 'sha256']) && name(run.id) && run.sequence === i + 1
  ) || new Set(runs.map(run => run.id)).size !== 3)
    return hold('Supply exactly three distinct runs in order.');
  if (runs.some(run => run.status !== 'passed' || run.sha256 !== report.expected))
    return hold('Investigate the first failed or inconsistent run. Keep all attempts.');
  return null;
}

function git(args, input = '') {
  return decode(execFileSync('git', [
    '-C', p('.'), '--no-pager', '--no-optional-locks', '--no-replace-objects', '-c', 'core.fsmonitor=false', ...args,
  ], {
    cwd: p('.'), input, stdio: 'pipe', timeout: 5000, maxBuffer: 1024 * 1024,
    // Git for Windows understands /dev/null. Node's Windows device path
    // cannot be used as a portable Git configuration filename.
    env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot,
      TEMP: process.env.TEMP, TMP: process.env.TMP,
      GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_NO_LAZY_FETCH: '1', GIT_ALLOW_PROTOCOL: '' },
  }));
}

function safe(path, pattern = false) {
  if (typeof path !== 'string' || path.length > 512 || !/^[a-z0-9._/ *?-]+$/i.test(path)) return false;
  if (/[*?]/.test(pattern ? path.split('/')[0] : path)) return false;
  if (pattern && (path.match(/[*?]/g) || []).length > 4) return false;
  const device = /^(?:con|nul|aux|prn|com[0-9]|lpt[0-9])(?:\.|$)/i;
  return path.split('/').every(part => part && !/^\.git$/i.test(part) && !/[. ]$/.test(part) && !device.test(part));
}

function plan(id, expected) {
  const file = p('.beads', 'issues.jsonl');
  const stat = fs.lstatSync(file);
  if (!fs.lstatSync(p('.beads')).isDirectory() || !stat.isFile() || stat.size > 4 * 1024 * 1024)
    return hold('Check the local task register.');
  const issues = decode(fs.readFileSync(file)).split('\n').filter(line => line.trim()).map(parse);
  const byId = new Map(issues.map(task => [task.id, task]));
  const task = byId.get(id);
  if (byId.size !== issues.length || task?.status !== 'in_progress' ||
      task.assignee !== (process.env.USER || 'agent') || !Array.isArray(task.deps) ||
      !task.deps.every(dep => name(dep) && byId.get(dep)?.status === 'closed'))
    return hold('Resolve duplicate tasks and dependencies, then claim this task.');
  if (!Array.isArray(task.scope) || !task.scope.length || !task.scope.every(s => safe(s, true)))
    return hold('Declare a bounded scope with a literal top-level path.');

  // Use Git's relative answer. Absolute paths can have multiple Windows spellings.
  const marker = fs.lstatSync(p('.git'));
  if (!marker.isFile() && !marker.isDirectory()) return hold('Check the worktree marker.');
  const location = git(['rev-parse', '--is-inside-work-tree', '--show-cdup']).replaceAll('\r\n', '\n');
  if (!location) return hold('Git returned no worktree information.');
  if (location !== 'true\n\n') return hold('Run the guard at the repository root.');
  const head = git(['rev-parse', '--verify', 'HEAD^{commit}']).trim();
  if (!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(head)) return hold('Verify the base commit.');
  const staged = git(['diff-index', '--cached', '--raw', '--no-abbrev', '-z', '--no-ext-diff',
    '--no-textconv', '--no-renames', '--ignore-submodules=none', head, '--']);
  if (!staged) return hold('Stage the candidate first.');
  const rows = staged.split('\0');
  if (rows.pop() !== '' || rows.length % 2) throw Error();
  const blobs = [];
  for (let i = 0; i < rows.length; i += 2) {
    const row = /^:(?:000000|100644|100755) (?:100644|100755) [0-9a-f]+ ([0-9a-f]+) [AM]$/.exec(rows[i]);
    const path = rows[i + 1];
    if (!row || !safe(path) || !matchesScope(path, task.scope))
      return hold('Stage only regular file additions and edits inside this task’s scope.');
    blobs.push(row[1]);
  }
  const types = git(['cat-file', '--batch-check=%(objecttype)'], blobs.join('\n') + '\n');
  if (types.replaceAll('\r\n', '\n') !== 'blob\n'.repeat(blobs.length))
    return hold('Restore the missing staged blobs.');
  const pin = createHash('sha256').update(JSON.stringify(['guard-v1', task, head, staged, expected])).digest('hex');
  return { ok: true, status: 'PLANNED', pin };
}

export async function guard(args, input = process.stdin) {
  const [action, id, hash] = args;
  if (args.length !== 3 || !['plan', 'check'].includes(action) || !name(id) || !digest(hash))
    return hold('Provide plan or check, a task ID and a lowercase SHA-256 digest.');
  let expected = hash;
  if (action === 'check') {
    try {
      const report = await readReport(input);
      const failure = review(report, hash);
      if (failure) return failure;
      expected = report.expected;
    } catch {
      return hold('Pipe one valid JSON report of at most 16 KiB without duplicate keys within five seconds.');
    }
  }
  try {
    const result = plan(id, expected);
    if (!result.ok || action === 'plan') return result;
    if (result.pin !== hash) return hold('Review changes to the task, commit, index or expected result.');
    return { ok: true, status: 'REVIEW' };
  } catch {
    return hold('Verify the task register, repository root, HEAD and Git index.');
  }
}
