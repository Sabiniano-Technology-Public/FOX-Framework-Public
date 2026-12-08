#!/bin/sh
# FOX installer — adopt (or upgrade) FOX in the current repo.
#
#   curl -fsSL -o install.sh https://raw.githubusercontent.com/Sabiniano-Technology-Public/FOX-Framework-Public/main/install.sh
#   sh install.sh                       # plan, then ask before writing
#   sh install.sh --yes                 # non-interactive
#   sh install.sh --yes --import-tasks TODO.md
#
# Before writing anything this script prints:
#   1. where the framework came from, the ref it checked out, and the commit;
#   2. the sha256 of the bin/fox it fetched;
#   3. the full bootstrap plan — every path FOX will create or modify.
# It then applies on a new branch (fox/bootstrap) and never touches your
# default branch.
#
# Verification:
#   FOX_REF          pin a tag, branch or commit (default: main)
#   FOX_BIN_SHA256   expected sha256 of bin/fox — a mismatch aborts
#   FOX_REPO         use a fork or mirror
#
# This script itself is fetched over HTTPS from raw.githubusercontent.com and
# nothing verifies its contents. Read it before running it, or download it,
# check its sha256 against a copy you trust, and run it locally. Piping
# `curl … | sh` is the least verifiable form and is shown last for that reason.
set -e

FOX_REPO="${FOX_REPO:-https://github.com/Sabiniano-Technology-Public/FOX-Framework-Public.git}"
FOX_REF="${FOX_REF:-main}"
TARGET="${FOX_TARGET:-$(pwd)}"
YES=0
PASS=""
for a in "$@"; do
  case "$a" in
    --yes|-y) YES=1 ;;
    *) PASS="$PASS \"$a\"" ;;
  esac
done

command -v git >/dev/null 2>&1 || { echo "[fox] git is required." >&2; exit 1; }
command -v node >/dev/null 2>&1 || { echo "[fox] Node.js 18+ is required: https://nodejs.org" >&2; exit 1; }
MAJOR=$(node -p 'process.versions.node.split(".")[0]')
[ "$MAJOR" -ge 18 ] || { echo "[fox] Node.js 18+ required (found $(node --version))." >&2; exit 1; }
[ -d "$TARGET/.git" ] || [ -f "$TARGET/.git" ] || { echo "[fox] $TARGET is not a git repository — run 'git init' there first." >&2; exit 1; }

TMP="$(mktemp -d 2>/dev/null || mktemp -d -t fox)"
trap 'rm -rf "$TMP"' EXIT

echo "[fox] Source:  $FOX_REPO"
echo "[fox] Ref:     $FOX_REF"

# A tag or branch clones in one step; a commit id needs an explicit fetch.
if ! git clone -q --depth 1 --branch "$FOX_REF" "$FOX_REPO" "$TMP/fox" 2>/dev/null; then
  echo "[fox] '$FOX_REF' is not a branch or tag — fetching it as a commit."
  mkdir -p "$TMP/fox"
  git -C "$TMP/fox" init -q
  git -C "$TMP/fox" remote add origin "$FOX_REPO"
  git -C "$TMP/fox" fetch -q --depth 1 origin "$FOX_REF"
  git -C "$TMP/fox" checkout -q FETCH_HEAD
fi

COMMIT=$(git -C "$TMP/fox" rev-parse HEAD)
VERSION=$(cat "$TMP/fox/VERSION" 2>/dev/null || echo unknown)
BIN_SHA=$(node -e "const c=require('crypto'),f=require('fs');process.stdout.write(c.createHash('sha256').update(f.readFileSync(process.argv[1])).digest('hex'))" "$TMP/fox/bin/fox")

echo "[fox] Commit:  $COMMIT"
echo "[fox] Version: $VERSION"
echo "[fox] bin/fox: sha256 $BIN_SHA"

if [ -n "${FOX_BIN_SHA256:-}" ]; then
  if [ "$FOX_BIN_SHA256" != "$BIN_SHA" ]; then
    echo "[fox] Checksum mismatch: FOX_BIN_SHA256=$FOX_BIN_SHA256 but the fetched bin/fox is $BIN_SHA." >&2
    echo "[fox] Refusing to run an unverified checkout." >&2
    exit 1
  fi
  echo "[fox] Checksum matches FOX_BIN_SHA256."
fi

echo "[fox] Target:  $TARGET"
echo "[fox] The plan below lists every path FOX will create or modify."
echo ""
eval node "\"$TMP/fox/bin/fox\"" bootstrap "\"$TARGET\"" $PASS
echo ""
if [ "$YES" != "1" ]; then
  printf "[fox] Apply this plan on a new branch fox/bootstrap? [y/N] "
  read -r REPLY < /dev/tty || REPLY=""
  case "$REPLY" in y|Y|yes|YES) ;; *) echo "[fox] Nothing changed."; exit 0 ;; esac
fi
eval node "\"$TMP/fox/bin/fox\"" bootstrap "\"$TARGET\"" --apply $PASS
