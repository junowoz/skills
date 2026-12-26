# Review brief

For a fresh agent that did not write the change.

```
Scope
Review the diff of <branch or PR>. Read only the changed files and what they call.

A finding counts if
- The code gives a wrong result, loses data, leaks a secret or breaks a stated rule.
- You can name the file, the line and the input that triggers it.

Skip
Style, naming, formatting, and problems that existed before this change.

Evidence
For each finding: file:line, the input or state, the wrong result. If you cannot state all three, drop it.

Limits
At most 5 minor findings. At most two rounds for visual work.

Independence
Judge the code, not the author's notes.

Output
A list sorted by severity. Say "no findings" if there are none.
```

## Flow
1. **Finder**: a fresh agent with the brief above.
2. **Verifier**: tries to reproduce each finding and drops what it cannot.
3. **Author**: fixes confirmed findings and shows the check output.
4. **People or branch rules** decide the merge. The finder never merges.

For things people see, attach screenshots and ask what changed in each round, not only what looks better.
