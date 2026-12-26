# Verification setup

Samples show the shape for Claude Code (hooks docs read 2026-12-26). Confirm key names before you write the file. For other agents, put the same script in CI.

## One check command

It runs from a fresh clone and exits nonzero on any failure, so people, agents and CI run the same thing.

```sh
#!/usr/bin/env sh
# scripts/check.sh
set -e
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm exec prettier --check .
```

## Stop hook

It runs the check when the agent thinks it is done. Exit code 2 blocks the stop and sends stderr back, so work continues. Any other nonzero code is a hook error and does not block. Cap the retries yourself, or a failure the agent cannot fix loops.

```sh
#!/usr/bin/env sh
# scripts/stop-check.sh
N_FILE=.claude/.stop-retries
OUT=$(mktemp)
N=$(cat "$N_FILE" 2>/dev/null || echo 0)
if sh scripts/check.sh >"$OUT" 2>&1; then rm -f "$N_FILE"; exit 0; fi
N=$((N + 1)); echo "$N" > "$N_FILE"
if [ "$N" -gt 3 ]; then rm -f "$N_FILE"; echo "Check still fails after 3 tries" >&2; exit 1; fi
tail -n 40 "$OUT" >&2
exit 2
```

```json
{
  "hooks": {
    "Stop": [{ "hooks": [{ "type": "command", "command": "sh scripts/stop-check.sh" }] }]
  }
}
```

## Deny rules

```json
{
  "permissions": {
    "deny": [
      "Bash(gh pr merge *)",
      "Bash(git push --force*)",
      "Bash(git checkout -- .)",
      "Bash(git checkout .)",
      "Edit(tests/acceptance/**)"
    ]
  }
}
```

Rules match text, so the two `git checkout` lines are two rules. Start the agent from the repository root so project settings load. The last line keeps acceptance tests from being weakened.

## Acceptance tests first
1. Write the tests for the new behavior before the change.
2. Run them and list which fail. That list is the work.
3. Protect those files.
4. Done: they pass and nothing else broke.

## Depth by stakes

| Change | Check |
|---|---|
| Small edit | Tests for what changed, full suite once |
| Feature | Acceptance tests, full suite, one fresh review |
| Migration, money, access, hard bug | Comparison runs, review, a second pass |
