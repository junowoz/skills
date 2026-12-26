#!/usr/bin/env bash
# Checks that this machine has what the kit needs. Usage: tools/doctor.sh
kit="$(cd "$(dirname "$0")/.." && pwd)"
bad=0
check() { if "${@:2}" >/dev/null 2>&1; then echo "ok       $1"; else echo "MISSING  $1"; bad=1; fi; }
check "ffmpeg" command -v ffmpeg
check "ffprobe" command -v ffprobe
check "python3" command -v python3
check "node 20 or newer" node -e 'process.exit(+process.versions.node.split(".")[0] >= 20 ? 0 : 1)'
check "studio packages (npm install in studio/)" test -d "$kit/studio/node_modules/remotion"
exit $bad
