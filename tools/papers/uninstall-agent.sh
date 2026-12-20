#!/bin/sh
# Remove the daily trial-paper download LaunchAgent. Downloaded PDFs, the
# manifest, the status file and the logs are left on disk.

set -eu

LABEL=com.spmpaper.trialpapers
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

launchctl bootout "gui/$(id -u)" "$PLIST" 2>/dev/null || true
rm -f "$PLIST"

if [ -f "$PLIST" ]; then
  echo "uninstall-agent: could not remove $PLIST" >&2
  exit 1
fi

echo "Removed $LABEL. papers/, the manifest and logs/ are untouched."
