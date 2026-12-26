# How a correction becomes a rule

Say "learn from this" to an agent that has `agents-learn-corrections`, or do it by hand:

1. **Note it.** What was made, what was wanted, and the exact words.
2. **Ask why.** What goes wrong if this is ignored? With no reason it is not a rule yet.
3. **Choose the place.** A check in a script, if a machine can see it. A value goes to the design tokens. One project's habit goes to that project's `AGENTS.md`. The rest goes to the skill for that kind of work.
4. **Write it**: what to do, why, a bad and a good example. Merge it with a rule that is there, or remove the one it replaces.
5. **Prove it** with the request that failed, with and without the change: [docs/testing.md](docs/testing.md).
6. **Open a pull request** that shows the correction and the two results.

A preference seen once waits. Seen twice, it is a rule.

## Rules for this repository

- **Name**: `area-verb-object`, such as `design-fix-layout`. The folder is `skills/<area>/<name>`. The name alone says what it does.
- **One owner for each rule.** Others point to it. Two copies end up disagreeing.
- **`SKILL.md` is short.** Decisions there, detail in `references/`, whole cases in `examples/`, and checks in `scripts/`.
- **Few skills.** Before you add one, try to extend one.
- **Nothing private.** Invented names, companies and amounts. Emails at `example.com`.
- **Own words.** Learn from others, name them in the sources, and do not copy their text, examples or code.
- **Identity** (colors, fonts, tokens, components, motion values) lives in `junowoz/design`. Skills hold method.

Run `node scripts/check-skills.mjs` before you push. Keep your own list of private words in `.private-terms`, which git ignores.
