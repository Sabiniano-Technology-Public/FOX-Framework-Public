#!/bin/sh
# Git pre-push hook: block pushes whose *outgoing commits* add obvious API
# keys/tokens, and (when pages.enabled: true) block pushes that would expose
# burrows/ paths marked private. Installed automatically by
# `./bin/fox customize` / `./bin/fox hooks install` (or on `./bin/fox claim`).
# Bypass once with: FOX_ALLOW_PUSH=1 git push ...
set -e
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
[ -n "$FOX_ALLOW_PUSH" ] && exit 0

PATTERN='sk-[a-zA-Z0-9]{20,}|gh[pousr]_[a-zA-Z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----'
ZERO=0000000000000000000000000000000000000000
FAIL=0

PAGES_ENABLED=$(grep -A2 '^pages:' "$ROOT/fox.config.yaml" 2>/dev/null | grep 'enabled:' | grep -c 'true' || true)

# Git feeds "<local ref> <local sha> <remote ref> <remote sha>" lines on stdin.
while read -r LOCAL_REF LOCAL_SHA REMOTE_REF REMOTE_SHA; do
  [ "$LOCAL_SHA" = "$ZERO" ] && continue  # branch deletion
  if [ "$REMOTE_SHA" = "$ZERO" ]; then
    RANGE="$LOCAL_SHA --not --remotes"     # new branch: only commits not on any remote
  else
    RANGE="$REMOTE_SHA..$LOCAL_SHA"
  fi

  # Only *added* lines in outgoing commits — removing a secret shouldn't block.
  if git -C "$ROOT" log -p --no-color $RANGE 2>/dev/null | grep -E '^\+' | grep -qE "$PATTERN"; then
    echo "[fox] BLOCKED: an outgoing commit on $LOCAL_REF adds what looks like a secret/API key." >&2
    echo "[fox] Inspect with: git log -p $RANGE | grep -nE '$PATTERN'" >&2
    FAIL=1
  fi

  if [ "$PAGES_ENABLED" = "1" ] && git -C "$ROOT" log --name-only --format= $RANGE 2>/dev/null | grep -q '^burrows/.*private'; then
    echo "[fox] BLOCKED: pages.enabled=true and an outgoing commit touches a private burrow file." >&2
    FAIL=1
  fi
done

[ "$FAIL" = "1" ] && { echo "[fox] Override (only if you're sure): FOX_ALLOW_PUSH=1 git push" >&2; exit 1; }
exit 0
