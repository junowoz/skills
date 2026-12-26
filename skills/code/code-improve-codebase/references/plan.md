# A plan someone else can carry out

Write it for an agent that is careful but knows nothing.

```
# <what is better afterwards>

Written at commit <short hash>. Depends on: <plan, or nothing>. Effort: S, M or L.

## Why
<what goes wrong today, for whom, with the evidence>

## Now
<path:lines> and the code itself, copied from the file

## Steps
1. <one change, with its path>
   Check: `<command>` -> <what it prints>
2. ...

## Follow this example
<path of code here that already does it the right way>

## Do not touch
<files and behavior that look related and are not>

## Test
<the case that fails before and passes after, and where tests like it live>

## Finished when
`<command>` exits 0. <what can be seen working>

## Stop and ask if
<the assumption that would make this plan wrong>
```

## What makes it fail

| Fault | Result | Instead |
|---|---|---|
| "As discussed above" | The reader has no above | Repeat it here |
| Lines copied from another agent's report | Wrong code, the first step fails | Copy from the file yourself |
| "Make it more robust" | Anything counts as done | A command and its result |
| No hash | Nobody knows whether the code moved | Compare: `git diff <hash> -- <paths>` |
| "Pick a good duration" | The reader has no taste to pick with | The value: 180 ms, `--ease-enter` |
| Six goals in one plan | Half is done, none can be merged | One plan, one pull request |

Before you hand it over, let an agent with an empty session read it and list what is unclear. You cannot see those gaps, because you fill them from memory.
