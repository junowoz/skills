# Test a skill

One question matters: **is the result better with the skill than without it?** If not, the skill only costs reading time.

## Compare

```bash
node scripts/compare.mjs run design-fix-layout form-step-review
```

It gives the same request to two fresh sessions of Claude Code, one with the skill and one without, and builds `runs/<skill>/<case>/index.html` with both results side by side and the list of checks. You need to be signed in to Claude Code, and it uses your plan. Both sessions may run commands inside their folder, so use only cases that you trust.

With Codex, Gemini or another agent: use `prepare`, give `request.txt` to a fresh session in each folder, then use `page`.

## Read the result

| Without | With | Do |
|---|---|---|
| Wrong | Right | Keep the rule |
| Right | Right | The rule adds nothing here. Try a harder case, or delete it |
| Wrong | Wrong | The rule is not clear, not found, or has no example. Fix the **skill** and run again |
| Right | Wrong | The skill does harm. Fix this first |

- Never repair the output by hand and move on. The skill would keep its fault.
- Check facts first (it fits at 390 px, the text is there), then taste.
- One run is an anecdote. Results vary, so run a close case three times before you decide.
- If the skill was not used at all, the problem is its `description`.

## Add a case

```
skills/<area>/<skill>/evals/<case>/
  prompt.md       the request, in the words of a person who does not know the skill
  files/          what the agent starts with, with invented data
  graders/*.md    one fact each that can be checked
  case.yaml, place-files.sh   for runners that use this format
```

The best cases are real requests that went wrong. Do not put the answer in the request: "fix the 14 px gap" tests nothing.

## Check the repository

```bash
node scripts/check-skills.mjs
```

Names, descriptions, broken links, the changelog, emails, secrets, hidden characters and private words. Run all the checks with `bash scripts/check.sh`.

## A run, as an example

2026-12-26, `design-fix-layout`, case `form-step-review`, one run on each side. Without on the left, with on the right, after pressing Continue with empty fields.

![The same form fixed twice](img/compare-design-fix-layout.png)

| Check | Without | With |
|---|---|---|
| Panels end on the same line at 1280 px | No, 255 px apart | Yes |
| One Back action | Yes | Yes |
| Shows every missing field | Only the first, in the browser's bubble | Both, next to each field |
| Fits at 390 px | Yes | Yes |

The two fresh agents were not two sessions of the script: the agent on the "with" side was told where the skill was. So this run tests the rules and not whether the `description` triggers.
