// fox bootstrap: the guarantee under test is "additive only — nothing that
// was yours is removed or overwritten, and --undo puts it back."
// Runs from the FOX source repo (cwd = repo root, set by the test runner),
// against a synthetic target repo in a temp dir. Skipped in repos that only
// carry a vendored copy of FOX, which can't bootstrap others.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const vendored = fs.existsSync(path.join(process.cwd(), '.fox', 'bootstrap-manifest.json'));
const { planBootstrap, applyBootstrap, undoBootstrap } = await import('../scripts/bootstrap.mjs');

const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim();

function makeTarget() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fox-target-'));
  git(dir, 'init', '-q');
  git(dir, 'config', 'user.email', 'test@example.com');
  git(dir, 'config', 'user.name', 'FOX Test');
  git(dir, 'config', 'commit.gpgsign', 'false');
  fs.writeFileSync(path.join(dir, 'README.md'), '# My Project\n\nOriginal readme text.\n');
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), '# House rules\n\nAlways use tabs.\n');
  fs.writeFileSync(path.join(dir, 'LICENSE'), 'Proprietary. All rights reserved.\n');
  fs.mkdirSync(path.join(dir, '.claude'));
  fs.writeFileSync(path.join(dir, '.claude/settings.json'), JSON.stringify({ model: 'opus', hooks: { Stop: [{ hooks: [{ type: 'command', command: 'echo bye' }] }] } }, null, 2));
  fs.mkdirSync(path.join(dir, 'openspec/changes/add-dark-mode'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'openspec/changes/add-dark-mode/proposal.md'), '# Dark mode\n');
  fs.writeFileSync(path.join(dir, 'TRACKER.md'), [
    '- [ ] Write onboarding doc',
    '- [x] Pick a license',
    '',
    '| Phase | Milestone / slice | Status | Next action and owner |',
    '| --- | --- | --- | --- |',
    '| 0 Control | M-M00 / M-S001 Index | COMPLETE | Maintain · Alice |',
    '| 1 Build | M-M01 / M-S011 Login | IN PROGRESS | Ship it · Bob |',
    '',
    '| Action | Slice | Deliverable |',
    '| --- | --- | --- |',
    '| M-A01 | M-S011 | Write the login tests |',
  ].join('\n'));
  fs.writeFileSync(path.join(dir, 'GAPS.md'), '| Gap | Consequence | Closure |\n| --- | --- | --- |\n| No backups | Data loss | Add cron |\n| ~~Old gap~~ | ~~gone~~ | done |\n');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'init');
  return dir;
}

test('bootstrap', { skip: vendored && 'vendored FOX copy — bootstrap runs from the FOX source repo' }, async (t) => {
  const dir = makeTarget();
  const before = git(dir, 'rev-parse', 'HEAD');

  await t.test('plan writes nothing', () => {
    const plan = planBootstrap(dir);
    assert.equal(plan.mode, 'install');
    assert.equal(git(dir, 'status', '--porcelain'), '');
    assert.ok(plan.actions.some((a) => a.path === 'README.md' && a.action === 'append-block'));
    assert.ok(plan.actions.some((a) => a.path === 'scouts' && a.action === 'link'), 'existing OpenSpec layout should be reused');
  });

  await t.test('apply refuses a dirty working tree', () => {
    fs.writeFileSync(path.join(dir, 'scratch.txt'), 'wip');
    assert.throws(() => applyBootstrap(dir, { runChecks: false }), /uncommitted changes/);
    fs.rmSync(path.join(dir, 'scratch.txt'));
  });

  let result;
  await t.test('apply commits on its own branch and never overwrites your files', () => {
    result = applyBootstrap(dir, { runChecks: false, imports: { tasks: 'TRACKER.md', gaps: 'GAPS.md' } });
    assert.equal(result.committed, true);
    assert.equal(git(dir, 'rev-parse', '--abbrev-ref', 'HEAD'), 'fox/bootstrap');

    // Every file that existed before is either untouched or only appended to.
    const changed = git(dir, 'diff', '--name-status', before, 'HEAD').split('\n').filter((l) => !l.startsWith('A'));
    assert.deepEqual(changed.map((l) => l.split('\t')[1]).sort(), ['.claude/settings.json', 'AGENTS.md', 'README.md']);
    const removedLines = git(dir, 'diff', before, 'HEAD', '--', 'README.md', 'AGENTS.md').split('\n').filter((l) => /^-[^-]/.test(l));
    assert.deepEqual(removedLines, [], 'README/AGENTS must only gain lines');
    assert.equal(fs.readFileSync(path.join(dir, 'LICENSE'), 'utf8'), 'Proprietary. All rights reserved.\n');
    assert.ok(fs.existsSync(path.join(dir, '.fox/LICENSE')), "FOX's MIT notice travels with the vendored code");
  });

  await t.test('existing Claude settings are merged, not replaced', () => {
    const merged = JSON.parse(fs.readFileSync(path.join(dir, '.claude/settings.json'), 'utf8'));
    assert.equal(merged.model, 'opus');
    assert.ok(merged.hooks.Stop, 'user hook kept');
    assert.ok(merged.hooks.PreToolUse, 'FOX hook added');
  });

  await t.test('existing OpenSpec changes stay visible as FOX scouts', () => {
    assert.ok(fs.existsSync(path.join(dir, 'scouts/add-dark-mode/proposal.md')));
  });

  await t.test('seeded THE_DEN scopes its no-Docker/no-server rule to FOX itself, not the repo', () => {
    const den = fs.readFileSync(path.join(dir, '.specify/memory/constitution.md'), 'utf8');
    assert.match(den, /Scope note/, 'should explain which sections govern the whole repo vs FOX itself');
    assert.match(den, /not this\s*\n?>?\s*project/i);
  });

  await t.test('CI workflows are opt-in, not installed by default', () => {
    assert.ok(!fs.existsSync(path.join(dir, '.github/workflows/fox-ci.yml')), 'fox-ci.yml must not appear without --with-ci');
    assert.ok(!fs.existsSync(path.join(dir, '.github/workflows/fox-sync-trails.yml')));
  });

  await t.test('instruction mirrors are real files, not symlinks (Windows checkout hazard)', () => {
    for (const mirror of ['CLAUDE.md', 'GEMINI.md', 'QWEN.md']) {
      const full = path.join(dir, mirror);
      assert.ok(fs.existsSync(full), `${mirror} should have been created`);
      assert.equal(fs.lstatSync(full).isSymbolicLink(), false, `${mirror} must not be a symlink`);
      assert.match(fs.readFileSync(full, 'utf8'), /^<!-- Generated by `fox sync`/);
    }
  });

  await t.test('importers bring existing tracking in, across multiple tables', () => {
    assert.equal(result.imported.tasks.imported, 5); // 2 checklist + 2 slices + 1 action
    assert.equal(result.imported.gaps.imported, 2);
    const beads = fs.readFileSync(path.join(dir, '.beads/issues.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    const login = beads.find((b) => b.slice === 'M-S011');
    assert.equal(login.status, 'in_progress');
    assert.equal(login.owner, 'Bob');
    assert.equal(beads.find((b) => b.slice === 'M-S001').status, 'closed');
    const gaps = fs.readFileSync(path.join(dir, 'risk/gaps.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    assert.equal(gaps.find((g) => g.gap === 'Old gap').status, 'resolved');
  });

  await t.test('re-importing the same source is idempotent, not duplicating', async () => {
    const { importTasks, importGaps } = await import('../scripts/bootstrap.mjs');
    const beforeTasks = fs.readFileSync(path.join(dir, '.beads/issues.jsonl'), 'utf8');
    const beforeGaps = fs.readFileSync(path.join(dir, 'risk/gaps.jsonl'), 'utf8');

    const r1 = importTasks(dir, path.join(dir, 'TRACKER.md'));
    assert.equal(r1.inserted, 0, 'same source, same ids — nothing new to insert');
    assert.equal(r1.updated, 0, 'nothing in the source changed either');
    assert.equal(
      fs.readFileSync(path.join(dir, '.beads/issues.jsonl'), 'utf8'),
      beforeTasks,
      'byte-identical — a no-op reimport must not dirty the tree'
    );

    const r2 = importGaps(dir, path.join(dir, 'GAPS.md'));
    assert.equal(r2.inserted, 0);
    assert.equal(r2.updated, 0);
    assert.equal(fs.readFileSync(path.join(dir, 'risk/gaps.jsonl'), 'utf8'), beforeGaps);

    // Checking a box in the tracker and reimporting closes the matching bead
    // (forward-only), without touching anything else.
    const tracker = fs.readFileSync(path.join(dir, 'TRACKER.md'), 'utf8');
    fs.writeFileSync(path.join(dir, 'TRACKER.md'), tracker.replace('- [ ] Write onboarding doc', '- [x] Write onboarding doc'));
    const r3 = importTasks(dir, path.join(dir, 'TRACKER.md'));
    assert.equal(r3.inserted, 0);
    assert.equal(r3.updated, 1);
    const beads = fs.readFileSync(path.join(dir, '.beads/issues.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    assert.equal(beads.find((b) => b.title === 'Write onboarding doc').status, 'closed');
  });

  await t.test('re-running is an upgrade that skips FOX files you edited', () => {
    fs.appendFileSync(path.join(dir, 'scripts/lib/scope.mjs'), '\n// my local tweak\n');
    git(dir, 'commit', '-q', '-am', 'local tweak');
    const plan = planBootstrap(dir);
    assert.equal(plan.mode, 'upgrade');
    const scope = plan.actions.find((a) => a.path === 'scripts/lib/scope.mjs');
    assert.equal(scope.action, 'skip');
    assert.match(scope.reason, /edited locally/);
  });

  await t.test('undo restores your files exactly and keeps imported data', () => {
    const r = undoBootstrap(dir);
    assert.equal(fs.readFileSync(path.join(dir, 'README.md'), 'utf8'), '# My Project\n\nOriginal readme text.\n');
    assert.equal(fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8'), '# House rules\n\nAlways use tabs.\n');
    assert.ok(fs.existsSync(path.join(dir, 'openspec/changes/add-dark-mode/proposal.md')), 'OpenSpec data untouched');
    assert.ok(!fs.existsSync(path.join(dir, 'bin/fox')));
    assert.ok(r.kept.some((k) => k.path === 'risk/gaps.jsonl'), 'imported gaps kept');
    assert.ok(r.kept.some((k) => k.path === 'scripts/lib/scope.mjs'), 'locally edited file kept, not deleted');
  });
});

test(
  "bootstrap force-adds FOX-owned paths the target's own .gitignore would otherwise swallow",
  { skip: vendored && 'vendored FOX copy — bootstrap runs from the FOX source repo' },
  () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fox-target-ignored-'));
    git(dir, 'init', '-q');
    git(dir, 'config', 'user.email', 'test@example.com');
    git(dir, 'config', 'user.name', 'FOX Test');
    git(dir, 'config', 'commit.gpgsign', 'false');
    fs.writeFileSync(path.join(dir, 'README.md'), '# My Project\n');
    // A blanket rule like this is exactly what silently swallowed bin/fox
    // under a plain `git add -A` before the check-ignore guard existed.
    fs.writeFileSync(path.join(dir, '.gitignore'), 'bin/\n');
    git(dir, 'add', '-A');
    git(dir, 'commit', '-q', '-m', 'init');

    const result = applyBootstrap(dir, { runChecks: false });
    assert.ok(result.ignoredPaths.includes('bin/fox'), 'bin/fox should be reported as force-added');
    const tracked = git(dir, 'ls-tree', '-r', '--name-only', 'HEAD');
    assert.ok(tracked.split('\n').includes('bin/fox'), 'bin/fox must actually be in the commit despite .gitignore');
  }
);

test(
  '--with-ci installs a GitHub caller onto the reusable workflow, and fully-inlined forge mirrors',
  { skip: vendored && 'vendored FOX copy — bootstrap runs from the FOX source repo' },
  () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fox-target-ci-'));
    git(dir, 'init', '-q');
    git(dir, 'config', 'user.email', 'test@example.com');
    git(dir, 'config', 'user.name', 'FOX Test');
    git(dir, 'config', 'commit.gpgsign', 'false');
    fs.writeFileSync(path.join(dir, 'README.md'), '# My Project\n');
    git(dir, 'add', '-A');
    git(dir, 'commit', '-q', '-m', 'init');

    applyBootstrap(dir, { runChecks: false, withCi: true });
    const githubWorkflow = fs.readFileSync(path.join(dir, '.github/workflows/fox-ci.yml'), 'utf8');
    const gitea = fs.readFileSync(path.join(dir, '.gitea/workflows/fox-ci.yaml'), 'utf8');
    const forgejo = fs.readFileSync(path.join(dir, '.forgejo/workflows/fox-ci.yaml'), 'utf8');

    // GitHub gets a thin caller onto the FOX repo's reusable workflow, not a
    // full copy of the steps — so a fix shipped upstream reaches every
    // adopter without re-copying.
    assert.match(githubWorkflow, /uses: .+\/\.github\/workflows\/fox-reusable\.yml@/);
    assert.doesNotMatch(githubWorkflow, /node bin\/fox doctor/);

    // Gitea/Forgejo can't reliably call a cross-repo reusable workflow, so
    // they get the steps inlined (mirrored from fox-reusable.yml by `fox
    // sync` in the FOX repo itself — see scripts/sync-mirrors.mjs) and both
    // stay byte-identical to each other.
    assert.match(gitea, /node bin\/fox doctor/);
    assert.equal(
      gitea.replace(/^# Generated.*\n(# .*\n)*\n?/m, ''),
      forgejo.replace(/^# Generated.*\n(# .*\n)*\n?/m, '')
    );
  }
);

test(
  'an adopted repo works: its own suite passes, the chat commands run, and nothing looks like a secret',
  { skip: vendored && 'vendored FOX copy — bootstrap runs from the FOX source repo' },
  async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fox-target-works-'));
    git(dir, 'init', '-q');
    git(dir, 'config', 'user.email', 'test@example.com');
    git(dir, 'config', 'user.name', 'FOX Test');
    git(dir, 'config', 'commit.gpgsign', 'false');
    // A project may have a chat/ folder of its own.
    fs.mkdirSync(path.join(dir, 'chat/skills'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'chat/skills/notes.txt'), 'mine\n');
    git(dir, 'add', '-A');
    git(dir, 'commit', '-q', '-m', 'init');
    applyBootstrap(dir, { runChecks: false });

    // Without this variable gone, the inner `node --test` reports to this one.
    const { NODE_TEST_CONTEXT, ...env } = process.env;
    const fox = (...args) => spawnSync(process.execPath, ['bin/fox', ...args], { cwd: dir, env, encoding: 'utf8' });

    await t.test('the vendored suite passes', () => {
      const r = fox('test');
      assert.equal(r.status, 0, r.stdout.split('\n').filter((l) => /^\s*(not ok|# fail)/.test(l)).join('\n'));
    });

    await t.test('fox workspace and fox chat-pack find what they need', () => {
      assert.equal(JSON.parse(fox('workspace', 'page.html').stdout).ok, true);
      assert.equal(JSON.parse(fox('chat-pack', 'pack').stdout).ok, true);
      assert.match(fs.readFileSync(path.join(dir, 'pack/CHAT_SYSTEM.md'), 'utf8'), /name: fox-start\n/);
    });

    await t.test('the pre-push guard would let the bootstrap commit through', () => {
      const guard = fs.readFileSync(path.join(dir, 'scripts/hooks/pre-push-guard.sh'), 'utf8');
      const pattern = new RegExp(guard.match(/^PATTERN='(.+)'$/m)[1]);
      const hits = git(dir, 'log', '-p', '--no-color').split('\n').filter((l) => l.startsWith('+') && pattern.test(l));
      assert.deepEqual(hits, []);
    });

    await t.test('undo leaves nothing behind', () => {
      fs.rmSync(path.join(dir, 'page.html'), { force: true });
      fs.rmSync(path.join(dir, 'pack'), { recursive: true, force: true });
      undoBootstrap(dir);
      const left = fs.readdirSync(dir, { recursive: true }).map(String).filter((f) => f.split(path.sep)[0] !== '.git');
      assert.deepEqual(left.map((f) => f.split(path.sep).join('/')).sort(), ['chat', 'chat/skills', 'chat/skills/notes.txt']);
    });
  }
);
