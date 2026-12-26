# Who covers what

Five roles. The review workflow carries four of them (`ROLES` in `workflows/review-pr.js`) and starts them; [qa-hunter.md](qa-hunter.md) is the fifth. To start one alone, use a general-purpose agent with the role text, the brief below and the model of the table.

| Asked for | Who | When |
|---|---|---|
| Code review | `code-reviewer`; for small changes a light built-in review (`/code-review low` in Claude Code) | every normal and risky change |
| Security | lens `access`: `code-reviewer` up to 500 lines, `risk-attacker` above | permission, session, token, route or agent tool changed |
| Privacy | same lens: what leaves, who sees it, what is logged. Secrets in files: a scanner in CI, not an agent | same |
| Money | lens `money`, same split | finance, billing, prices, tax, payroll |
| Data architecture | `risk-attacker`, lens `data`, on the plan; then the migration, same split | new table, migration, deletion, backup |
| Design and words | `screen-reviewer`, lens `design` | a screen changed; on its own for a new screen in a change over 500 lines |
| Breaking the screens | `screen-reviewer`, lens `break` | same |
| QA | `qa-hunter`, whole product | release, several branches joined, or a new journey with an outside service |
| Simplicity | `/simplify` by the writer before the review; the code reviewer names what to delete | over 400 lines, or a new shared module |
| CI/CD efficiency | `code-reviewer`, when workflow, build or deploy files changed | automatic |
| Proof | `prover`: tests repairs; before that, only blocking findings that one reviewer did not run | after a blocking repair |

## Limits

- At most 3 agents running code and 1 in the browser at once; 6 reviewers in a run; one full check at a time, run by the writer.
- Agents never share a folder, port, database or browser address. Stop only your own processes.
- Turns: 40 for code, 60 for attackers and the prover, 70 in a browser. More screens than that: one run for each group.

## Brief for an agent started alone

```
Mode and lens:      <repair, access>
Repository, range:  <path>, <base sha>..<head sha>
Goal and rules:     <what it must do; who may do what>
Findings:           <for repair: id, steps, what was repaired>
Copy, port:         git clone --shared <path> <temporary folder>/<agent>; port <5301 and up>
Decisions, known:   <decision log>, <known defects>
Return:             findings with steps and proof, notChecked, worked, finished yes or no
```

State facts and rules. Leave out your opinion of the code: it steers the reviewer.

## Three opinions on a design

For a new screen, one reviewer gives one taste. Three with different questions cover more and repeat less: **craft** (layout, type, color), **use** (states, motion, keyboard, phone) and **meaning** (is it clear, what comes first, real data). Each one looks at the running screen or its pictures, not at a description. Tell the person where they disagree. A second round covers only what was repaired, and new wishes become follow-ups.

## Models

Names are for Claude. With another vendor use its mid-size model for Sonnet, its largest for Opus and its smallest for Haiku.

| Agent | Default | Why |
|---|---|---|
| `code-reviewer`, `screen-reviewer` | Sonnet, medium | trial of 12 planted defects: 10 found by each. Opus: 11 and 10, in 1.4 times the time |
| `risk-attacker` | Opus, high | same score in the trial (8 and 8), but on large branches Opus found 8 blocking defects after Sonnet had finished. The review gives Opus to the first attacker only |
| `qa-hunter`, `prover` | Sonnet, medium | not in the trial |
| the agent that reads the change | Haiku | copies output, judges nothing |

## Changing the roster

Keep an agent only while it earns its cost. After ten runs without a proven finding, remove it. The attacker added no planted defect in the trial, and the limit of 500 lines rests on that one change: move it when real pull requests say so. Before trusting `code-reviewer` over the built-in `/code-review medium`, run both on the same past defects and keep the one that finds more.
