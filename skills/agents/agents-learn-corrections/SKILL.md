---
name: agents-learn-corrections
description: "Turn the corrections a person makes while working with an agent into rules that stop the same mistake next time, saved in the right place: a check, a skill, the project's rules file or a design system. Use it when someone says 'remember this', 'you did it again', 'I already told you', 'make this a rule', 'learn from this session', 'update the skill', 'aprende isso', 'vira regra', 'já te falei isso' or 'aprende de esto', at the end of a session with several corrections, and whenever a skill produced a wrong result. It fixes the source, not only the output."
license: MIT
metadata:
  author: junowoz
  summary: "Turns your corrections into rules, in the right place"
---

# Learn from corrections

A correction fixes one result. A rule fixes every later one. This skill moves a correction to the place where it will be read at the right moment, with enough of the reason that the next agent can judge a case nobody listed.

## 1. Collect

Read the conversation, not your memory of it. Look for:
- a direct correction ("no, use the token"),
- the same request made twice,
- an edit the person made by hand after yours (`git diff` between your version and theirs),
- something they accepted with a condition ("fine, but smaller"),
- something they praised that was not in any rule. *Why:* rules made only from complaints teach what to avoid and never what to repeat.

Write each as one line: what you did, what they wanted, their words.

## 2. Find the reason

For each line ask: **what would go wrong if I ignored this?** That sentence is the why. If you cannot say it, ask the person once, for all the unclear ones together. If nobody can answer now, save the rule with "Why: not stated" and list it as a question. Do not invent it, and do not write a guess as "(inferred)": a made-up reason will be used to justify the wrong choice later.

- Bad: "Juice up the buttons less." (No reason, no limit.)
- Good: "A press scales to 0.97, never lower. Lower looks like the button is falling away, and on a list of rows the eye follows the wrong thing."

## 3. Is it a rule at all?

| It is | Do |
|---|---|
| A fact about this one task | Fix the result and stop. *Why:* each extra rule makes the others less read |
| A preference shown once, with no reason | Note it as a candidate in `corrections.md`. Promote it when it comes back. If the person asked for all of them to be saved, save it as a rule: their word decides |
| Shown twice, or stated as "always" or "never" | Rule |
| Already a rule that was not followed | Do not add it again. Find why it was missed: wrong place, vague wording, or no example. Fix that |
| In conflict with a rule | Ask which one wins, then delete or narrow the other. Two rules that disagree are worse than none, because the agent picks one at random |

## 4. Put it where it will be read

If the check covers only part of the rule, write the check and one sentence for the rest. Take the first row that fits. Higher rows are stronger, because they do not depend on an agent remembering.

| Can it be… | Put it in | Example |
|---|---|---|
| checked by a machine | a lint rule, test or script | "No `transition: all`" |
| a value | the design tokens or a constant | "Our radius is 8" |
| true for one repository | AGENTS.md or CLAUDE.md of that repository | "Migrations are append-only" |
| true for one kind of work, anywhere | the skill for that work | "Submit stays enabled" |
| about how this person likes to work | their personal rules file or the agent's memory | "Answer in Portuguese" |

Never put names, clients, amounts, keys or private links in a skill others can install. Keep the lesson and change the story.

## 5. Write it

Use `references/rule-format.md`. In short: what to do, why, a bad example and a good one, and when it does not apply. Then make room: merge it with a neighbour, or delete a rule it replaces.

## 6. Prove it

Run the request that went wrong **with the old text and with the new text**, each in a fresh session, and put the results side by side. Two empty folders with the same files, the same request, and no word about which text is which.

- The new one is right and the old one is wrong: keep the rule.
- Both are right: the rule does nothing. Leave it out.
- Both are wrong: rewrite the rule or its example. Do not fix the output by hand and move on, because then the skill still has the bug.

Add the request as a test case, so a later edit cannot undo it.

## 7. Show it before saving

Give the person the list: the correction, the rule, the place. They can strike lines. If they already asked you to save ("make these rules"), save first and show the same list after: a second question for the same yes wastes their time. Save, commit on a branch, and say in one line what will be different next time. See `examples/session.md`.

## Looking further back

For "what should I automate?" or "which skill is missing?", use `references/find-patterns.md`. It counts what came back over weeks, not what happened today.
