#!/usr/bin/env bash
# Saves one frame of the final video as the cover (1080x1920 JPG). Usage: tools/cover.sh <project-dir> [second]
set -euo pipefail
dir="${1:?project dir}"
ffmpeg -y -loglevel error -ss "${2:-1}" -i "$dir/out/final.mp4" -frames:v 1 -vf scale=1080:1920 -q:v 2 "$dir/out/cover.jpg"
echo "$dir/out/cover.jpg"
