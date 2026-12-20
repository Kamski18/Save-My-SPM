#!/bin/sh
# Install the daily trial-paper download as a launchd LaunchAgent.
#
#   sh tools/papers/install-agent.sh [hour] [minute]
#   sh tools/papers/install-agent.sh --dry-run [hour] [minute]
#
# Defaults to 03:30 local time. RunAtLoad is on, so a run missed while the Mac
# was asleep happens on the next wake (launchd coalesces missed calendar runs).
# --dry-run prints the plist without writing or loading it.

set -eu

DRY_RUN=0
if [ "${1:-}" = "--dry-run" ]; then
  DRY_RUN=1
  shift
fi

REPO=$(cd "$(dirname "$0")/../.." && pwd)
NODE_BIN=$(command -v node || true)

if [ -z "$NODE_BIN" ]; then
  echo "install-agent: node was not found on PATH. Install Node 18+ and retry." >&2
  exit 1
fi

NODE_VERSION=$("$NODE_BIN" -p 'process.versions.node')
NODE_MAJOR=${NODE_VERSION%%.*}
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "install-agent: Node $NODE_VERSION is too old; the downloader needs 18+ (it uses fetch)." >&2
  exit 1
fi

HOUR=${1:-3}
MINUTE=${2:-30}

case "$HOUR" in ''|*[!0-9]*) echo "install-agent: hour must be 0-23" >&2; exit 1;; esac
case "$MINUTE" in ''|*[!0-9]*) echo "install-agent: minute must be 0-59" >&2; exit 1;; esac
if [ "$HOUR" -gt 23 ] || [ "$MINUTE" -gt 59 ]; then
  echo "install-agent: time out of range (hour 0-23, minute 0-59)" >&2
  exit 1
fi

LABEL=com.spmpaper.trialpapers
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LOG_DIR="$REPO/logs"

mkdir -p "$HOME/Library/LaunchAgents" "$LOG_DIR"

TMP=$(mktemp)
cat > "$TMP" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>Label</key>
	<string>$LABEL</string>
	<key>ProgramArguments</key>
	<array>
		<string>$NODE_BIN</string>
		<string>$REPO/tools/papers/download.mjs</string>
	</array>
	<key>WorkingDirectory</key>
	<string>$REPO</string>
	<key>StartCalendarInterval</key>
	<dict>
		<key>Hour</key>
		<integer>$HOUR</integer>
		<key>Minute</key>
		<integer>$MINUTE</integer>
	</dict>
	<key>RunAtLoad</key>
	<true/>
	<key>ProcessType</key>
	<string>Background</string>
	<key>StandardOutPath</key>
	<string>$LOG_DIR/launchd.out.log</string>
	<key>StandardErrorPath</key>
	<string>$LOG_DIR/launchd.err.log</string>
</dict>
</plist>
PLIST

plutil -lint "$TMP" >/dev/null

if [ "$DRY_RUN" -eq 1 ]; then
  cat "$TMP"
  rm -f "$TMP"
  exit 0
fi

mv "$TMP" "$PLIST"

# Reload so a re-install picks up a changed time or a new node path.
launchctl bootout "gui/$(id -u)" "$PLIST" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"

echo "Installed $LABEL"
echo "  runs daily at $(printf '%02d:%02d' "$HOUR" "$MINUTE"), and on load/next wake after a missed run"
echo "  plist: $PLIST"
echo "  node:  $NODE_BIN ($NODE_VERSION)"
echo "  files: $REPO/papers"
echo "  log:   $LOG_DIR/papers-\$(date +%Y-%m-%d).log"
