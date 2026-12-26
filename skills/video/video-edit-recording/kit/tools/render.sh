#!/usr/bin/env bash
# Renders <project-dir>/edit.json with the Short composition into out/final.mp4.
# Usage: tools/render.sh <project-dir> [scale]     scale 1 = 1080x1920 (default), 2 = 2160x3840
# Remotion downloads its own browser. Where that is blocked, set REMOTION_BROWSER to a Chrome headless shell.
set -euo pipefail
kit="$(cd "$(dirname "$0")/.." && pwd)"
dir="$(cd "${1:?project dir}" && pwd)"
scale="${2:-1}"
slug="$(basename "$dir")"
mkdir -p "$kit/studio/public"
ln -sfn "$dir" "$kit/studio/public/$slug"
trap 'rm -f "$kit/studio/public/$slug"' EXIT
# paths in edit.json are relative to the project; Remotion serves them from public/<slug>/
python3 -I - "$dir" "$slug" <<'PY'
import json, pathlib, sys
root, slug = pathlib.Path(sys.argv[1]), sys.argv[2]
edit = json.loads((root / "edit.json").read_text(encoding="utf-8"))
edit["videoSrc"] = f"{slug}/{edit['videoSrc']}"
for item in edit.get("inserts", []):
    item["src"] = f"{slug}/{item['src']}"
if isinstance(edit.get("captions"), str):
    edit["captions"] = json.loads((root / edit["captions"]).read_text(encoding="utf-8"))
(root / "work" / "edit.resolved.json").write_text(json.dumps(edit), encoding="utf-8")
PY
browser=()
if [ -n "${REMOTION_BROWSER:-}" ]; then browser=(--browser-executable="$REMOTION_BROWSER"); fi
cd "$kit/studio"
npx remotion render Short "$dir/out/final.mp4" --props="$dir/work/edit.resolved.json" --scale="$scale" --codec=h264 --video-bitrate=10M \
  ${browser[@]+"${browser[@]}"}
echo "$dir/out/final.mp4"
