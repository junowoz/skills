#!/usr/bin/env bash
# Creates projects/<YYYY-MM-DD>-<slug>/ and copies the recording into raw/. The original is never changed.
# Usage: tools/new.sh <slug> [video-file]
set -euo pipefail
cd "$(dirname "$0")/.."
slug="${1:?usage: new.sh <slug> [video]}"
src="${2:-}"
dir="projects/$(date +%F)-$slug"
[ -e "$dir" ] && { echo "already exists: $dir" >&2; exit 1; }
mkdir -p "$dir"/{raw,assets,work,out}
printf '# %s\n\n**Thesis:** \n**Proof:** \n' "$slug" > "$dir/script.md"
if [ -n "$src" ]; then cp "$src" "$dir/raw/"; fi
echo "$dir"
