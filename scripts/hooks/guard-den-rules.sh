#!/bin/sh
# Claude Code PreToolUse hook: blocks edits to THE_DEN.md / .specify/memory/
# constitution.md without an explicit confirmation flag, since these are
# meant to be rarely-changed global laws.
set -e
FILE_ARG="$1"
case "$FILE_ARG" in
  *THE_DEN.md|*constitution.md)
    if [ -z "$FOX_ALLOW_DEN_EDIT" ]; then
      echo "[fox] Blocked: edits to THE_DEN.md / constitution.md require FOX_ALLOW_DEN_EDIT=1." >&2
      exit 2
    fi
    ;;
esac
exit 0
