#!/usr/bin/env bash
# Converts the recording to a constant 30 fps and lists the silences. Cuts nothing: cuts are approved first.
# Usage: tools/prep.sh <project-dir> <file-in-raw>
set -euo pipefail
dir="${1:?project dir}"
f="${2:?file in raw/}"
ffmpeg -y -loglevel error -i "$dir/raw/$f" -vf fps=30 -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -ar 48000 "$dir/work/clip.mp4"
ffmpeg -hide_banner -i "$dir/work/clip.mp4" -af silencedetect=noise=-35dB:d=0.4 -f null - 2>&1 \
  | grep -oE "silence_(start|end): [0-9.]+" > "$dir/work/silences.txt" || true
ffprobe -v error -show_entries format=duration -of csv=p=0 "$dir/work/clip.mp4" > "$dir/work/duration.txt"
echo "$dir/work: clip.mp4 ($(cat "$dir/work/duration.txt")s), silences.txt"
