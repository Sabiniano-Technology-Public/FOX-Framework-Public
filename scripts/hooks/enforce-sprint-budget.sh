#!/bin/sh
# Advisory hook: print current spend vs. budget before a tool runs. Never
# blocks — FOX degrades model tier via router/fox-router.mjs instead of
# refusing outright.
set -e
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
node "$ROOT/bin/fox" budget --quiet 2>/dev/null || true
exit 0
