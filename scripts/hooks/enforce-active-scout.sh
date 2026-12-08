#!/bin/sh
# Claude Code PreToolUse hook: warn (non-blocking) if an Edit/Write targets
# src/ while no scout has an open proposal. Exit 0 always — this is advisory.
set -e
SCOUTS_DIR="$(dirname "$0")/../../scouts"
if [ -d "$SCOUTS_DIR" ]; then
  COUNT=$(find "$SCOUTS_DIR" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | wc -l | tr -d ' ')
  if [ "$COUNT" = "0" ]; then
    echo "[fox] Note: no active scout under scouts/ — consider './bin/fox scout new <slug>' first." >&2
  fi
fi
exit 0
