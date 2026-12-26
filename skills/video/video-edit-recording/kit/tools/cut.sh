#!/usr/bin/env bash
# Keeps the approved parts, joins them, and sets the loudness to -14 LUFS.
# Usage: tools/cut.sh <project-dir> "0-12.4,14.1-30"     (seconds of work/clip.mp4)
set -euo pipefail
dir="${1:?project dir}"
keep="${2:?ranges, for example 0-12.4,14.1-30}"
filters=""
joined=""
n=0
IFS=',' read -ra ranges <<< "$keep"
for r in "${ranges[@]}"; do
  start="${r%-*}"
  end="${r#*-}"
  filters+="[0:v]trim=start=$start:end=$end,setpts=PTS-STARTPTS[v$n];"
  # a 12 ms fade at each edge removes the click a hard audio cut makes
  len=$(awk "BEGIN{print $end-$start}")
  out=$(awk "BEGIN{print $len-0.012}")
  filters+="[0:a]atrim=start=$start:end=$end,asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st=$out:d=0.012[a$n];"
  joined+="[v$n][a$n]"
  n=$((n + 1))
done
ffmpeg -y -loglevel error -i "$dir/work/clip.mp4" \
  -filter_complex "${filters}${joined}concat=n=$n:v=1:a=1[v][a];[a]loudnorm=I=-14:TP=-1.5:LRA=11[an]" \
  -map "[v]" -map "[an]" -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -ar 48000 "$dir/work/cut.mp4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$dir/work/cut.mp4"
