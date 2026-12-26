# Take over old work

An old branch that joins without conflicts can still be wrong: the product may have moved on. Decide about the idea before you touch the branch.

## 1. What was it for?

Read the title, the text, the linked task, the comments and the whole diff. Write the goal in one sentence. The description is a claim, so check it against the code, and look for work that was never committed.

## 2. What happened since?

Fetch first. Look at what the base gained since the branch left it (`git log <merge-base>..origin/main -- <paths>`), and search merged pull requests for the same goal.

- Is the problem already solved in another way?
- Was the code it changes moved or removed on purpose?
- Would joining it leave two ways to do one thing?

## 3. Say which of three

| Decision | When | Next |
|---|---|---|
| **Update** | The goal and the shape are still right | Rebase, check, push |
| **Rewrite** | The goal is right, the shape no longer fits | Describe the smallest new version. Ask first |
| **Close** | Solved, replaced, or no longer worth it | Show the evidence. The owner closes it |

Age alone is not a reason to close, and hours already spent are not a reason to keep.

## 4. Update without losing anything

Work in a separate worktree. Note the commit at the top of the remote branch. After the rebase, `git range-diff` shows whether a commit lost something. Then push with a lease on that exact commit:

```
git push --force-with-lease=<branch>:<commit you saw> origin <branch>
```

If it is refused, someone pushed. Fetch and look; never force. A conflict about what the product should do is a question for the owner, not for you to settle.

On a branch that belongs to someone else, ask before you rewrite its history. Otherwise put their commits on a new branch and add yours after them.

## 5. Keep the credit

Their commits stay theirs. If everything is squashed, name them as co-author with the identity from their own commits, and link the first pull request.

Report: the decision and why, what you received, what you changed, what you saw working, what is not checked.
