---
name: code-ship-change
description: "Take a code change from idea to merged and watched: size it, write it, check it, have independent agents review it, repair, prove the repair, open the pull request, merge and follow the deploy. Use it only when the person asks for this flow by name or asks for a full agent review of a change, such as 'use code-ship-change', 'use the ship flow', 'review this with agents before merge', 'usa o fluxo de agentes' or 'revisa com agentes antes do merge'. It starts several agents and costs tokens, so do not load it because a task looks like code work. For CI speed use code-speed-up-ci; for a whole-project audit use code-prepare-launch."
license: MIT
metadata:
  author: junowoz
  summary: "Takes a change from request to a reviewed pull request"
---

# Ship a change

It holds for this session only, from the moment the person asks. Do not write it into memory or an instruction file. The person's words and the repository's instructions win over it.

Three ideas carry the flow, and each has a reason:

- **The change decides who reviews it.** A one-line fix with five reviewers wastes money, and a payment change with none loses it.
- **The writer never judges its own work, and reviewers never edit.** An author repeats its own blind spot, and a reviewer that edits stops being independent.
- **A finding counts only with steps that reproduce it.** Without steps, half the time goes to arguing about opinions.

```
scope -> write -> checks, and the app starts -> draft PR -> review -> repair -> full check once
      -> proof of the repair -> ready -> CI or recorded check -> merge -> watch -> clean
```

## How to start the reviewers

| Your tool | How |
|---|---|
| Claude Code with the Workflow tool | Call it with `scriptPath` = `workflows/review-pr.js` of this skill and the `args` of step 5. Asking for this flow is the person's yes to that tool |
| Any tool with subagents (Claude Code, Codex, Gemini CLI) | Start each reviewer with the brief in [references/roster.md](references/roster.md) |
| No subagents | Open a new session for each reviewer, with only the brief and the range. Never review in the session that wrote the code |

## 1. Size

Lines are added plus removed, without tests, lockfiles, generated files, migrations and documents.

| Size | When | Review | Agents |
|---|---|---|---|
| **Small** | up to 150 lines, no risky path, new screen, new dependency or build change | one light code review; none for text only. The writer opens the changed screen | 0 to 1 |
| **Normal** | the rest | code reviewer, and screen reviewer if a screen changed | 2 to 4 |
| **Risky** | any size, touching access and private data, money, stored data or deletion | the same two up to 500 lines, and the code reviewer also takes the risks. Over 500, one attacker for each kind of risk as well | 2 to 8 |

The counts include the small agent that reads the change, and the prover.

- Risky follows the `Delivery` block of the repository's `AGENTS.md` (sample in [references/pull-request.md](references/pull-request.md)). Without one, whole words of the path decide (`stripe`, `session`, `payroll`), only in files with logic. Lines count too: a new route, a permission check, an amount in cents, a deletion.
- In doubt, run the review: it sizes the change itself. You may raise the size freely; write in the pull request why you lowered it.
- Over 1,500 lines, split the pull request. Over 4,500 the review is partial, and you say so. Smaller pull requests save more than fewer agents do.

## 2. Ask about cost once

Before the first run with more than 5 agents, or a sweep of a whole app, ask once, in the person's language, recommendation first:

> This round has 8 agents. I suggest the mid-size model for all, and the largest one only for whoever attacks money and access. Is that fine, or do you want the largest for everything?

If your tool shows usage, start with that number. Pass the answer as `model`. No answer: leave it out, which gives the recommendation. The answer is for this session.

## 3. Order

1. **Scope.** Fetch; look for open pull requests on the same files; open a short branch. Small: one sentence. Normal: goal, done-check, what stays out, and for a new screen the journey from the first click. Risky: also the rule, who may do what, what happens to existing data, and the way back. If a rule about money, access or deletion is unclear, ask before writing. A new table or ownership rule goes first to `risk-attacker`, lens `data`, mode `plan`, because a wrong table is cheap to change only before it has rows.
2. **Write.** One builder for each area, never two on the same shared path. For an outside service (bank, payment, mail), build a local stand-in that sends data shaped like the real one and refuses what the real one refuses. The same pull request updates the document that states the behavior.
3. **Check.** Test what changed, then the project's check command. The development server and the production build must start. No tests in the project: build, start, and open the changed page. Over 400 lines, simplify now, not after the review.
4. **Draft pull request**, with [the template](references/pull-request.md). Push and open it only when the person or the repository allows it.
5. **Review.** Commit first: agents review the commit. Arguments: `{"repo": "<path>", "base": "origin/main", "head": "<branch or PR number>", "notes": "<goal and rules>"}`. Each reviewer has its own copy, port and local database; the browser runs after the code reviewers, because full runs side by side fail on timeouts.
6. **Repair.** The writer runs the steps of each finding, also those that were only read, and may reject one with evidence. Repair blocking findings, and important ones the change introduced. Name the kind of defect, find its other places, put the rule in the shared path, and add one test for all of them. The rest becomes a task.
7. **Prove.** Full check once. If something blocking was repaired: one new agent, `prover` in mode `repair` (`risk-attacker` for money or access), with the findings and the repair range. That is round two, and the last. If the same kind of defect returns, stop repairing cases: change the shared path or reduce the scope, and say so.
8. **Merge, watch, clean**: [references/pull-request.md](references/pull-request.md). Delete the `workDir` the review returned.

**Release** (a minor or major version, or several branches joined): one `qa-hunter`, and one `risk-attacker` with lens `release`. Not for each pull request.

## 4. Done means

| Size | Evidence |
|---|---|
| Small | check command exit 0 on the final commit, with its last lines; the change seen working once |
| Normal | also: development server and build started; every proven blocking and introduced important finding closed; each "not checked" line decided; pictures at desktop and phone when a screen changed |
| Risky | also: the steps of each blocking finding, run by another agent, no longer work; one test covers the kind of defect; the migration ran on a copy with old rows; the way back is written; the owner said yes |

`NOT FULLY REVIEWED`, or any agent under `didNotRun`, is never "clean": run it again or tell the person.

- Bad: "All tests pass, ready to merge."
- Good: "`pnpm check` exit 0 at `4f1c2ab`. Opened /invoices at 1280 and 390. One blocking finding (another member could delete an invoice) repaired and proven by a second agent. Not checked: Safari."

## Taking over someone's pull request

Read the description, the open threads and the failing checks first. Say what you found before you change anything. Keep the author's commits, answer each open thread with the commit that settles it, and update the description when the scope changes, because the next reader starts there. For an old branch, or work another agent left, read [references/take-over.md](references/take-over.md).

## Files

- [references/roster.md](references/roster.md): the five roles, the brief, models and limits.
- [references/qa-hunter.md](references/qa-hunter.md): the whole-product tester.
- [references/pull-request.md](references/pull-request.md): template, `Delivery` block, where checks run, merge and after.
- [references/take-over.md](references/take-over.md): old branches and work left by someone else.
- [references/lessons.md](references/lessons.md): the measurements behind the rules.
- [examples/finding.md](examples/finding.md): a finding that counts, and one that does not.
- `workflows/review-pr.js`: the review as a Claude Code workflow.
