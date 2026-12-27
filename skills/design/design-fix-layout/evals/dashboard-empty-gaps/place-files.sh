#!/usr/bin/env bash
set -eu
files="$(dirname "$0")/files"
# A case that starts from nothing has no files folder.
if [ -d "$files" ]; then cp -R "$files/." .; fi
