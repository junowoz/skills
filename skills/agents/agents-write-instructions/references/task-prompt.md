# Task prompt template

Copy, fill in, delete what does not apply. The goal and the check matter most.

```
Goal
<One or two sentences. Who uses the result and why.>

Done means
<A check anyone can run: command, test file or script. Show me its real output.>

How it is scored
<What a better result looks like: speed, size, pixel match, failing cases.>

Do not change
<Files, behavior, public names, data.>

Out of scope
<Areas to leave alone. Off limits: deploy, push, messages.>

Material
<Screenshots, drawings, files attached directly.>

Ask me first if
<The step leaves the repository, spends money, sends something or deletes data.>

If you are blocked
Save the partial work, list what is done and what blocked you, and stop. Do not work around the block.

Working style
Check claims against the code, including claims from other agents.
Do what I asked. At the end, list other work that looks worthwhile and leave it alone.
For a long task: a plan first, then a note at each milestone.
```

## Example (made-up project)

```
Goal
The invoice list loads slowly for accounts with 5,000 rows. Make it usable.

Done means
`pnpm test invoices` passes and `tools/bench-list.mjs` prints a p95 under 300 ms on the seeded database. Paste both outputs.

Do not change
The API response shape and the existing tests.

Out of scope
Auth, billing, the export feature. No commits.

Material
Screenshot of the slow page, network tab open.
```

## Feedback on an iteration

Weak: "Make it better."
Strong: "The header wraps at 320 px and the second button is cut. Keep 1280 px as it is. Fix only the narrow case, then show 320 and 1280."

## A score for open problems

A number lets the agent decide when to stop: "Reduce the bundle below 180 KB without removing features. Report the size after each change." Give the number you really need; an invented one sends the work the wrong way.
