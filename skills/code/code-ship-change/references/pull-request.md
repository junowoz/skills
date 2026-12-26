# Pull request, merge, and after

## Template

```
<what was wrong or missing, and what changes for the person who uses it>

Size: <small, normal, risky>, <lines>. <why, if lowered by hand>
Proof: `<check command>` exit 0 at <commit>; <what was opened and seen, with the picture or output>
Review: <agents and models>; <n> proven, <n> repaired, <n> rejected because <reason>
Not checked: <line and decision for each, or "nothing">
Publishes: <what the merge publishes, or "nothing">. Way back: <command or steps>
```

Follow the repository's rule on AI attribution lines. No customer names, amounts or secrets. Pictures use test data.

## The `Delivery` block

Put this in the project's `AGENTS.md`, so that no agent has to guess:

```
## Delivery
Check: pnpm check (runs in CI)
Risky paths: src/billing, src/auth, db/migrations
Merge publishes: yes, production in about 4 minutes. Way back: redeploy the previous release
Decisions: docs/decisions.md. Known defects: docs/known.md
```

## Where the checks run

Each project chooses one place and writes it in its `AGENTS.md`. Without such a line, use the CI the repository already has.

| Place | When it fits |
|---|---|
| Where the agent works: the developer's computer, or the session's machine in the cloud | private project of one person or few; the checks finish in minutes. One command runs everything and records the result on the commit |
| GitHub Actions | public repository, several people, or the project already lives well with it |
| Another machine or service | the checks need more power or another system. A new server is spending: the owner decides |

Wherever they run:

- While you work, run what the change affects. Before the merge, run everything once: a change in one area can break another.
- The full run starts from a clean copy of the pushed commit, never from the working folder, and leaves its result on that commit.
- When the base branch moved, take it in and run again. Two green branches can fail together.
- A part that did not run is not a pass.
- macOS minutes of GitHub cost about ten times the Linux ones: build Mac and iOS apps on the Mac, or only for a release.

## Before the merge

- The checks are green on the last commit: CI, or the recorded run of the project's own gate. A repository with neither: the check output of that same commit is in the pull request. No commit after the check.
- Nothing blocking is open, and every "not checked" line has a decision: checked now, a task, or accepted by the owner.
- The project's own gate (for example a release command that writes the status) is the last step, not a replacement for the review.

| Case | Who decides |
|---|---|
| The merge publishes | the owner, in the chat. Ask once with a list: "May I publish 81, 82 and 84?" The yes covers only the ones named, at the commits shown |
| The merge does not publish | the main session, when the repository's instructions or the owner allow it; otherwise ask |
| Something blocking is open, or the checks are red | nobody |

Never switch on automatic merge where a merge publishes.

## After

1. Follow the deploy with `gh pr checks --watch` or the deploy log, in the background. No agent waits.
2. Open the health address, use the changed flow once without creating real records, and read the errors for 10 minutes, 30 if risky.
3. Tell the owner in three lines: what is live, what was checked, what is left. If it broke, say so first, with the way back. Going back also publishes, so the owner decides.
4. Delete the merged branch, its worktree, the review's `workDir` and the servers this session started. Only what this session made.

## Title and first lines

The title often becomes the commit, so it says what is better, in the repository's style. The text opens with the problem as the person described it. A list of changed functions is what the diff is for.

- Bad: `refactor(invoices): move filter state to URL params`
- Good: `fix(invoices): keep filters when you come back from an invoice`

Before you open it, check that the branch has no pull request yet, read the whole diff against the base, and look for secrets in text and pictures.

## Comments

Write one only when it answers someone or records a decision. Lead with the conclusion, point to the line or the output, and separate what you checked from what you think. Say that an agent wrote it if the account belongs to a person. Resolve a thread only after its answer is posted.

## While it waits

- Use one watcher that wakes you on an event. Do not write a loop with `sleep`, and do not post "still waiting".
- Act only on checks and comments newer than your last push.
- A bot's finding is a claim. Reproduce it, then repair it or answer with the reason.
- **Do not let the review grow the change.** Real faults in the intended case are repaired here. Extra guards and extra tests become a follow-up. Prefer the repair that removes code.
- Run a failed check again only when the log shows a fault of the machine, such as a lost connection. A test that fails now and then is a fault of the project: report it.
