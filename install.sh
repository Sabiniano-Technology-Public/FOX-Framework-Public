#!/bin/sh
# FOX installer — adopt (or upgrade) FOX in the current repo.
#
#   curl -fsSL https://raw.githubusercontent.com/xgrayfoxss21/FOX-Framework---Focus-Orchestration-eXecution/main/install.sh | sh
#   curl -fsSL .../install.sh | sh -s -- --yes --import-tasks TODO.md     # non-interactive
#
# Shows the plan first and asks before changing anything. Applies on a new
# branch (fox/bootstrap); never touches your default branch. Needs git + Node 18+.
set -e
FOX_REPO="${FOX_REPO:-https://github.com/xgrayfoxss21/FOX-Framework---Focus-Orchestration-eXecution.git}"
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

TMP="$(mktemp -d 2>/dev/null || mktemp -d -t fox)"
trap 'rm -rf "$TMP"' EXIT
echo "[fox] Fetching FOX…"
git clone -q --depth 1 "$FOX_REPO" "$TMP/fox"

eval node "\"$TMP/fox/bin/fox\"" bootstrap "\"$TARGET\"" $PASS
echo ""
if [ "$YES" != "1" ]; then
  printf "[fox] Apply this plan on a new branch fox/bootstrap? [y/N] "
  read -r REPLY < /dev/tty || REPLY=""
  case "$REPLY" in y|Y|yes|YES) ;; *) echo "[fox] Nothing changed."; exit 0 ;; esac
fi
eval node "\"$TMP/fox/bin/fox\"" bootstrap "\"$TARGET\"" --apply $PASS
