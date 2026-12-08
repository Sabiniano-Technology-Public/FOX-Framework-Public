// Per-task file-path scoping — concept from Squelette (see ATTRIBUTION.md),
// reimplemented from scratch. A bead can declare which paths its work is
// allowed to touch; this module turns those glob patterns into matchers and
// checks a list of changed files against them. Zero dependencies: a small
// glob-to-RegExp translator, not a full minimatch implementation.
//
// Supported glob syntax: `*` (any chars except /), `**` (any chars incl.
// /), `?` (one char). That covers the common cases (`scripts/**`,
// `docs/*.md`) without needing a package.

function globToRegExp(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*') {
      if (glob[i + 1] === '*') {
        re += '.*';
        i++;
      } else {
        re += '[^/]*';
      }
    } else if (c === '?') {
      re += '[^/]';
    } else if ('.+^${}()|[]\\'.includes(c)) {
      re += '\\' + c;
    } else {
      re += c;
    }
  }
  return new RegExp(`^${re}$`);
}

export function matchesScope(filePath, scopes) {
  if (!scopes || scopes.length === 0) return true; // no scope = unrestricted
  const normalized = filePath.replace(/^\.?\//, '');
  return scopes.some((pattern) => globToRegExp(pattern.replace(/^\.?\//, '')).test(normalized));
}

// Given a set of changed files and the in-progress, scoped beads currently
// claimed by `assignee`, return the files that fall outside every claimed
// bead's scope. An empty result means everything staged is in-scope (or no
// scoped bead is claimed at all, in which case nothing is enforced).
export function findOutOfScopeFiles(changedFiles, scopedBeads) {
  if (!scopedBeads.length) return [];
  const out = [];
  for (const file of changedFiles) {
    const inAnyScope = scopedBeads.some((b) => matchesScope(file, b.scope));
    if (!inAnyScope) out.push(file);
  }
  return out;
}
