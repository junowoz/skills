# A worked run, as a format to copy

The counts come from a real run on a production React app. The score and fix lines show the shape of a report; fill them with your own measured values, never copy them.

**Request:** "polish the Tasks page on phone".

1. Scope: `src/tasks/*`, widths 320, 390, 768, 1280, light and dark.
2. Project rules read: `DESIGN.md` (four sizes, two weights, spacing `--s0..--s6`). Config generated from `styles.css` (see `checker.md`).
3. Baseline, folder-level run with the project's config: 275 findings across the app; filter to the folder you touch and keep that number.
4. Measure: `node scripts/measure.mjs snippet targets` in the console at 390 px, `snippet overflow` at 320 px, `measure.mjs contrast` for each text token in both themes.
5. First three fixes, by user impact: a blocker first (for example an unnamed icon button), then a hit area under 44 px on phone, then an off-scale gap.
6. Rubric table (areas 1 to 11, before, after, one line of evidence each), total out of 33.
7. Fresh reviewer, round 1, then round 2 for blockers only. Stop.
8. Report: checker counts before and after by rule, decisions (dated), open items, `Not verified`, verdict.

Open items go in plain words: what, why it waits, who decides.
