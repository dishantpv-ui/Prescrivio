#!/bin/bash
# Install (or reinstall) the daily launchd job for the outreach agent.
# Safe to re-run: it replaces the existing job.
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="$HERE/com.prescrivio.outreach.plist"
LABEL="com.prescrivio.outreach"
TARGET="$HOME/Library/LaunchAgents/$LABEL.plist"

mkdir -p "$HERE/../logs" "$HOME/Library/LaunchAgents"
plutil -lint "$SRC" >/dev/null
cp "$SRC" "$TARGET"

launchctl bootout "gui/$UID/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$UID" "$TARGET"
launchctl enable "gui/$UID/$LABEL" 2>/dev/null || true

echo "installed: $TARGET"
launchctl list | grep -i prescrivio || echo "job registered (not listed yet)"
echo "next runs: daily at 10:20 and 17:40 local time; a missed run starts on wake."
echo "logs: $HERE/../logs/daily.log"
