# How to write a rule

```
**<What to do, as an instruction.>** *Why:* <what goes wrong otherwise.>
- Bad: <the real mistake, shortened>
- Good: <the same case, right>
- Not when: <the exception, if there is one>
```

| Do | Why |
|---|---|
| Say what to do, not only what to avoid | "Do not use grey text" leaves a hundred other options |
| Use a number or a name when there is one | "Snappy" means 100 ms to one reader and 400 to another |
| Use the real mistake as the bad example | An invented one is too easy; nobody makes it |
| Keep it under 60 words | Long rules are skimmed, and the exception at the end is lost |
| No capitals and no "always, always" | If all rules shout, none does. The reason is what convinces |

## The candidates file

`corrections.md`, beside the rules file or in the skills repository:

```
| Date | Correction, in the person's words | Seen | Where it went |
|---|---|---|---|
| 2026-01-10 | "too much space above the title" | 1 | candidate |
| 2026-01-14 | "again the title is far from the text" | 2 | design-fix-layout, rule 4 |
```

Look at it once a week. A candidate that has not returned in two months goes away.

## How strong is the signal?

| Signal | Example | Trust |
|---|---|---|
| Said in words, with a reason | "Never red here, red means overdue" | Rule |
| Edited by hand | They changed 240 ms to 160 ms | Rule for this case. The diff holds the value |
| Nudged several times | "smaller", "a bit more", "yes" | Keep the value where they stopped, not the nudges |
| Undone or refused | They reverted the shadow | Candidate. Ask why |
| Accepted something unusual | "Good, keep it like that" | Candidate |

Silence is not a signal. Neither is "revert that" after an idea they wanted to try.

## How wide is the rule?

For one correction there are three rules: this button (too narrow, never used again), buttons for payments (a kind of case), all buttons (often false). Choose the middle one, unless the person said "always".

If you worked out the reason yourself, write "(inferred)" after it. The person can then correct the reason, and an agent knows not to lean on it.

Note the date and a few of the person's words in the commit, not in the rule. When a rule and a later choice disagree, the date says which is current.

## Clean up

Every few months read all the rules in one go. Remove those a check now covers, those nobody met, and those that say the same as another. If a rule was broken although it was written, more text will not help: turn it into a check.
