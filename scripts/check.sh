#!/usr/bin/env bash
# Every check of this repository. There is no GitHub Actions: run it before a pull request, in the cloud or on a computer.
# Private words to refuse come from .private-terms or PRIVATE_TERMS; without them that one check is empty.
set -euo pipefail
cd "$(dirname "$0")/.."
node scripts/check-skills.mjs
node scripts/build.mjs --check
node --test skills/design/design-polish-screen/scripts/test/ui-check.test.mjs skills/design/design-polish-screen/scripts/test/measure.test.mjs
node --test scripts/checkers.test.mjs scripts/repository.test.mjs
find skills -name '*.mjs' -not -path '*/node_modules/*' -print0 | xargs -0 -n1 node --check
