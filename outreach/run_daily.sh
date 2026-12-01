#!/bin/bash
# Unattended daily run for the Prescrivio outreach agent.
# Called by launchd (see schedule/) or by hand: bash run_daily.sh
# Pass DRY_RUN=1 to render without sending.
#
# The GitHub Action is the primary trigger. This script is the backup for when
# GitHub drops the scheduled run: it syncs with origin first so both runners
# read the same daily send count, and pushes its own state afterwards.
set -u
cd "$(dirname "$0")" || exit 1
mkdir -p logs
LOG=logs/daily.log
export PATH="$HOME/.local/bin:$PATH"

# Keep the log bounded so an unattended install cannot fill the disk.
if [ -f "$LOG" ] && [ "$(wc -c < "$LOG" | tr -d ' ')" -gt 5000000 ]; then
  mv -f "$LOG" "$LOG.1"
fi

sync_state() {
  local label="$1"
  git -C .. fetch --quiet origin main || return 0
  if ! git -C .. merge --ff-only --quiet origin/main; then
    echo "--- $(date '+%Y-%m-%d %H:%M:%S %Z') $label: origin/main diverged; skipped ---" >> "$LOG"
    return 1
  fi
  return 0
}

if ! sync_state "pre-run"; then
  exit 0
fi

if [ "${DRY_RUN:-0}" = "1" ]; then
  CMD=(/usr/bin/python3 agent.py run --dry-run)
else
  CMD=(/usr/bin/python3 agent.py run)
fi

{
  echo "--- $(date '+%Y-%m-%d %H:%M:%S %Z') run start ---"
  "${CMD[@]}"
  status=$?
  echo "--- $(date '+%Y-%m-%d %H:%M:%S %Z') exit $status ---"
} >> "$LOG" 2>&1

# Publish whatever the run learned, so the next runner (GitHub or local) sees it.
if [ "${DRY_RUN:-0}" != "1" ] && [ $status -eq 0 ]; then
  git -C .. add data reports >/dev/null 2>&1
  if ! git -C .. diff --cached --quiet; then
    git -C .. commit --quiet -m "Outreach run $(date '+%Y-%m-%d') (local backup)"
    sync_state "post-run" >/dev/null 2>&1 || true
    git -C .. push --quiet origin main >/dev/null 2>&1 || true
  fi
fi

exit $status
