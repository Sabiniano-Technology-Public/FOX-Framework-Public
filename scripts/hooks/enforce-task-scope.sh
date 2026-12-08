#!/bin/sh
# Git pre-commit hook. Two checks, both cheap:
#  1. Secret scan on *added lines* of staged changes — catches a leaked key
#     at commit time instead of at push time (FOX_ALLOW_SECRET=1 to bypass).
#  2. Task scope: blocks a commit whose staged files fall outside every
#     in-progress, scoped bead claimed by the current user (concept from
#     Squelette — see ATTRIBUTION.md). No scoped bead claimed = nothing
#     enforced. Bypass with FOX_ALLOW_OUT_OF_SCOPE=1.
# Installed automatically by `./bin/fox customize` / `./bin/fox hooks install`.
set -e
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"

PATTERN='sk-[a-zA-Z0-9]{20,}|gh[pousr]_[a-zA-Z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----'
if [ -z "$FOX_ALLOW_SECRET" ]; then
  HITS=$(git -C "$ROOT" diff --cached -U0 --no-color 2>/dev/null | grep -E '^\+[^+]' | grep -cE "$PATTERN" || true)
  if [ "$HITS" != "0" ] && [ -n "$HITS" ]; then
    echo "[fox] BLOCKED: staged changes add $HITS line(s) that look like a secret/API key." >&2
    echo "[fox] See them with: git diff --cached | grep -nE '$PATTERN'" >&2
    echo "[fox] Override (only if it's a false positive): FOX_ALLOW_SECRET=1 git commit ..." >&2
    exit 1
  fi
fi

node "$ROOT/scripts/check-scope.mjs"
