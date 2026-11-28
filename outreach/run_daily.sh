#!/bin/bash
# Unattended daily run for the Prescrivio outreach agent.
# Called by launchd (see schedule/) or by hand: bash run_daily.sh
# Pass DRY_RUN=1 to render without sending.
set -u
cd "$(dirname "$0")" || exit 1
mkdir -p logs
LOG=logs/daily.log

# Keep the log bounded so an unattended install cannot fill the disk.
if [ -f "$LOG" ] && [ "$(wc -c < "$LOG" | tr -d ' ')" -gt 5000000 ]; then
  mv -f "$LOG" "$LOG.1"
fi

{
  echo "--- $(date '+%Y-%m-%d %H:%M:%S %Z') run start ---"
  /usr/bin/python3 agent.py run
  status=$?
  echo "--- $(date '+%Y-%m-%d %H:%M:%S %Z') exit $status ---"
} >> "$LOG" 2>&1

exit $status
