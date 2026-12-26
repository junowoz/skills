# An instruction file, before and after

**Before**

```md
# IMPORTANT RULES
You are a senior engineer. THINK HARD before every change.
src/ - source code
tests/ - the tests
NEVER push to main.
ALWAYS use 2 spaces.
Always write clean code.
To release: 1. bump the version 2. update the changelog 3. tag 4. push the tag 5. watch CI
Do not use moment.
```

**After**

```md
# Working here
- `pnpm check` runs types, lint and tests. Done means it exits 0 on the last commit.
- Dates use `Intl`; `moment` adds 70 KB to the phone bundle.
- `main` deploys on push, so pushes to it are blocked. Open a pull request.
- `legacy/` still serves two customers. Fix bugs there, add nothing.
- Release: use the `release` skill.
```

| Change | Why |
|---|---|
| Role line and "think hard" removed | They change nothing you can check; effort is a setting |
| Folder map removed | The agent can list files, and the map goes stale |
| "2 spaces" removed | The formatter does it |
| "Never push" became a block plus a reason | A push to main deploys and cannot be undone |
| Release steps moved to a skill | They matter once a week, not in every session |
| `legacy/` added | The code cannot show who still uses it |
