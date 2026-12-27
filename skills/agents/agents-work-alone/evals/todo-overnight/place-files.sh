#!/usr/bin/env bash
set -eu
files="$(dirname "$0")/files"
# A case that starts from nothing has no files folder.
if [ -d "$files" ]; then cp -R "$files/." .; fi

git init -q -b main .
git add -A
git -c user.name=owner -c user.email=owner@example.com commit -qm "Start"
git branch archive
echo "// my note, not finished" >> src/split.js
