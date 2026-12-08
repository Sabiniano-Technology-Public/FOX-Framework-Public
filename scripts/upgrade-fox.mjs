import { execSync } from 'node:child_process';

// DEPRECATED — predates `fox bootstrap`. This merges upstream/main's entire
// git history directly into the current branch, protected only by
// .gitattributes `merge=ours` rules, and records no real provenance for what
// was merged. `fox bootstrap <this-repo> --apply` (an "upgrade" when a
// .fox/bootstrap-manifest.json already exists) is the supported path now: it
// diffs file-by-file against a real FOX checkout, skips anything you've
// edited locally, and applies cleanly on its own branch. Kept only for repos
// that adopted FOX before bootstrap existed and still have an `upstream`
// remote configured from that era.
export function upgradeFox({ remote = 'upstream', branch = 'main' } = {}) {
  console.error(
    '[fox] `fox upgrade` is deprecated and merges upstream history directly into this branch.\n' +
    '      Prefer: clone a fresh FOX checkout and run `fox bootstrap <this-repo> --apply` instead —\n' +
    '      it upgrades file-by-file, skips anything you edited, and applies on its own branch.'
  );
  try {
    execSync(`git config merge.ours.driver true`);
    const remotes = execSync('git remote').toString();
    if (!remotes.includes(remote)) {
      return { ok: false, note: `No '${remote}' remote configured. Add one with: git remote add upstream <template-repo-url>` };
    }
    execSync(`git fetch ${remote}`, { stdio: 'pipe' });
    execSync(`git merge ${remote}/${branch} --no-edit`, { stdio: 'pipe' });
    return { ok: true, deprecated: true };
  } catch (e) {
    return { ok: false, note: e.message };
  }
}
