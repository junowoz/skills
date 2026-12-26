#!/usr/bin/env bash
# Creates projects/<YYYY-MM-DD>-<slug>/ from templates/production.
# Usage: tools/new.sh <brand> <slug> [voice-file]
set -euo pipefail
cd "$(dirname "$0")/.."
brand="${1:?brand (a folder in brands/)}"
slug="${2:?slug}"
voice="${3:-}"
[ -f "brands/$brand/brand.toml" ] || { echo "brand not found: brands/$brand" >&2; exit 1; }
dir="projects/$(date +%Y-%m-%d)-$slug"
[ -e "$dir" ] && { echo "already exists: $dir" >&2; exit 1; }
mkdir -p "$dir"/{raw,assets,work,out}
cp templates/production/{brief.md,storyboard.md} "$dir"/
sed "s/__BRAND__/$brand/" templates/production/scenes.py > "$dir/scenes.py"
name="voice.wav"
if [ -n "$voice" ]; then
  name="voice.${voice##*.}"
  cp "$voice" "$dir/raw/$name"
fi
sed "s#raw/voice.wav#raw/$name#" templates/production/cuts.json > "$dir/cuts.json"
echo "$dir"
echo "next: put the word transcript in $dir/raw/transcript.json (tools/transcript.py), edit cuts.json, run tools/narrate.py $dir"
