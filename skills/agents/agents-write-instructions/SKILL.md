---
name: agents-write-instructions
description: "Write and prune instructions for coding agents: AGENTS.md, CLAUDE.md, GEMINI.md, task prompts, review files, skills, hooks, deny rules and CI checks, plus the choice of model and effort. Use it when someone says 'improve my CLAUDE.md', 'write AGENTS.md', 'write a prompt for a long task', 'write a skill', 'we have too many skills', 'which model should I use', 'set up agent review', 'melhore o CLAUDE.md', 'escreva um prompt', 'qual modelo usar', 'poda el CLAUDE.md' or 'mejora el prompt', and before a long unattended run. To turn a correction into a rule, use agents-learn-corrections. Not for ordinary coding."
license: MIT
metadata:
  author: junowoz
  summary: "Writes and trims `CLAUDE.md`, `AGENTS.md`, prompts and skills"
---

# Write instructions for agents

A prompt sets the goal. It does not enforce anything. For every step nobody watches, choose what covers it: the model's own judgment, the harness (settings, hooks, deny rules) or the environment (CI, tests, branch rules). *Why:* a sentence can be forgotten in a long session; a check cannot.

Product facts here carry a date. Read the tool's current docs before you depend on a flag, a limit or a model name.

## 1. Where does the rule live?

Ask: if the agent gets this wrong once, can I undo it?

| Answer | Put the rule in |
|---|---|
| Yes, easily | One sentence in the instruction file with its reason, or nothing |
| No (lost work, leaked secret, merge, deploy, message sent) | A deny rule, hook or CI check, plus one sentence that says why, so the agent does not route around the block |
| It is a procedure of several steps | A skill (`references/write-a-skill.md`) |
| A formatter, linter or type checker can enforce it | That tool, not prose |

- Bad: `NEVER force push!!!` in a file, and nothing else.
- Good: a deny rule for `git push --force*`, and "Force push is blocked because two people share these branches."

Deny rules match command text, so list each spelling. Cloud sessions may not load a repository's hooks, so let CI repeat the check. If only the file was asked for, write the file and propose the deny rule at the end, because settings change what the person's agent may do. Setup: `references/verification.md`.

## 2. Keep the file small

**Remove** folder maps, "think hard", capital-letter emphasis, step lists, patches written for an older model, rules a linter enforces and rules repeated in another file. *Why:* every line is read in every session, and a stale or loud line weakens the ones that matter.

**Keep** exact build and test commands, facts the code cannot show (old quirks, where secrets live), the owner's preferences, and one line that says what "done" means.

**Give a reason with every rule.** A reason lets the agent handle the case the rule did not foresee.

- Bad: "Do not edit `schema.ts`."
- Good: "Do not edit `schema.ts`: it is generated from `schema.prisma`, so changes are lost on the next build."

**Check it against the project.** Run every command the file names, and compare its facts with the manifest and the folders. *Why:* a wrong command costs each session a failed attempt.
- Bad: "Run `npm test`" kept in a project with a `pnpm-lock.yaml`.
- Good: the command that you ran and saw pass. If it fails, say so to the owner and do not document it as working.

**Look for two rules that disagree**, such as "always add tests" and "never touch `test/`". Ask which wins, or keep the one the code follows and say so.

Run `node scripts/check-instructions.mjs AGENTS.md`, then follow `references/pruning.md`. The script does not see contradictions or stale facts.

## 3. One file for every agent

Write `AGENTS.md`, which Codex, Gemini CLI (when configured) and others read. Claude Code reads it when the project has no `CLAUDE.md` (version 2.1.277 or later); where a `CLAUDE.md` exists, put `@AGENTS.md` inside it. A project with only a `CLAUDE.md` and one agent can stay that way: propose the move and do not make it during a cleanup. *Why:* two copies drift, and each agent then follows a different project. Put a rule for only part of the code in a file inside that folder.

## 4. Write the task prompt

Give the whole problem, not a list of steps. The model plans well; what it lacks is the goal, the evidence and the limits.

1. The goal, and who uses the result.
2. The check that proves "done", with its real output.
3. What must not change, and what is out of scope.
4. The source material itself: attach the screenshot, do not describe it.
5. When to stop and ask: anything that leaves the repository, spends money or deletes data.
6. What to do when blocked: save partial work, say what blocked you, stop.
7. "Do what I asked. List other worthwhile work at the end and leave it alone."

- Bad: "Improve the invoice page. Be careful and do your best."
- Good: "The invoice list is slow for accounts with 5,000 rows. Done: `tools/bench-list.mjs` prints a p95 under 300 ms. Do not change the API shape. Paste the output."

Template and full example: `references/task-prompt.md`.

## 5. Verification

- "Done" is a check someone can run. Ask for its real output, because a claim is not evidence.
- Match checking to stakes. Small edit: tests for what changed, the full suite once. Money, access or migration: as much as needed.
- Prefer checks that are hard to fool: a real flow, a property test, old against new. A unit test written by the same agent often repeats its own mistake.
- Write acceptance tests first and protect them from edits.
- A check that did not run is not a pass. Name it.

## 6. Delegation and review

- The lead decides and reads summaries. A worker gets one scoped job and returns a small output.
- The reviewer did not write the code. A second pass tries to reproduce each finding. The author fixes. People or branch rules merge.
- Cap rounds (two for visual work) and minor findings (five), because later rounds polish noise.
- Put key rules in the worker's own brief; do not trust them to be relayed.

Template: `references/review-template.md`. A full flow for code: `code-ship-change`.

## 7. Model and effort

Names and prices change every few months, so choose by test and not by habit: take one real task with a known answer, run it on two models, compare time, cost and whether the check passes, and keep the cheaper one that passes. Start at the default effort. Go lower for quick work with a check, higher for migrations and hard bugs. Notes: `references/models-and-effort.md`.

## 8. Context

Long sessions are summarized, and details get lost. A limit that must survive belongs in a hook or CI. Split big work across sessions with a short handoff (`agents-close-session`).

## Before a long unattended run

- [ ] "Done" is a runnable check.
- [ ] What cannot be undone is blocked by a rule, not by a sentence.
- [ ] Source material is attached.
- [ ] Files out of scope are named.
- [ ] The instruction file was pruned for this model.
- [ ] The reviewer is a fresh agent with a cap.

## Files

- `references/pruning.md`: what to delete, keep and convert.
- `references/write-a-skill.md`: when a skill is worth it, how it starts, when to merge or delete one.
- `references/task-prompt.md`: prompt template and example.
- `references/verification.md`: check script, Stop hook, deny rules, acceptance tests.
- `references/review-template.md`: brief for a reviewer.
- `references/models-and-effort.md`: roles, effort, how to compare.
- `references/long-outputs.md`: API settings for long runs.
- `examples/before-after.md`: a file pruned from 14 lines to 5.
- `scripts/check-instructions.mjs`: linter for instruction files (Node, no dependencies, no network).
