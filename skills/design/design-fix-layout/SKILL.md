---
name: design-fix-layout
description: "Measure and fix the layout of a UI screen in pixels: alignment, row heights, shared edges, empty gaps, overflow, wrapping and content that jumps, on desktop, the real window width and phone. Use it whenever you build, change or review a screen, page, top bar, sidebar, form, card row, stepper, dashboard or dialog, and before saying UI work is done, even if the person only says 'it looks off', 'misaligned', 'too much empty space', 'fix the layout', 'align this', 'make it cohesive', 'the page jumps while it loads', 'layout shift', 'está desalinhado', 'tem espaço vazio demais' or 'está desalineado'. It fixes the code and measures again until the screen is clean. For touch, slow network and extreme data use design-test-screen; for a full polish use design-polish-screen."
license: MIT
metadata:
  author: junowoz
  summary: "Finds and fixes alignment, spacing, overflow and content that jumps, with measurements"
---

# Fix the layout

Layouts fail in small, measurable ways: a 32 px button next to a 40 px tab, a label
that floats with no container, a card that stops at two thirds of the row, a step
label that touches the edge. These defects are invisible in a screenshot scaled to
60 %, and obvious to the person using the screen. So this skill has one core habit:
**measure, then judge**. Every rule below can be checked with `getBoundingClientRect`,
and the bundled `scripts/audit.js` does it for you.

Files:
- `scripts/run-audit.js`: measures a URL or file at several widths (headless Chromium).
- `scripts/audit.js`: the same checks inside a browser you already control.
- `references/fix-playbook.md`: the standard fix for each kind of issue.
- `scripts/find-shifts.js`: lists what moves by itself while the page loads and after a click.
- `references/layout-shift.md`: why content jumps, and how to keep its place.
- `references/grid-theory.md`: the reasoning and numbers behind the rules (Josef
  Müller-Brockmann's *Grid Systems in Graphic Design* and the rules derived from it),
  with one default for every point where the sources disagree.
- `references/resize-and-translate.md`: who shrinks, where to break, and other languages.
- `references/case-file.md`: real failures and the measurement that exposed each one;
  skim it before a review so you know what to look for.
- `examples/before-after.md`: three small defects with bad and good code.
- `assets/expect-row-aligned.ts`: rule 1 and 9 as a Playwright test helper.

**Where the numbers come from.** Read the project's tokens and design-system docs first; they win over every default here. Use the token and not its value in a screen, because two copies drift apart. If the
project has a design system that you cannot open, say so and do not guess its values. The rules
are about relationships (same height, same edge, whole units), not about one scale.

## Default mode: fix, then prove it

Unless the user asks only for a review, this skill ends with the screen fixed, not
with a list. On every run:

1. Measure the changed screens (`scripts/run-audit.js` or `audit.js`, see below).
2. For each issue, apply the standard fix from `references/fix-playbook.md` in the
   code: token first, then the shared component, then the screen.
3. Measure again. Repeat until every width is clean (stop after 5 rounds and report
   what is left and why).
4. Check rules 6, 7, 8 and 10 by reading the screen, rule 11 with `scripts/find-shifts.js`
   when something loads late, and fix those too.
5. Run the project's own checks for what you touched (type-check, lint, the tests
   that cover the screen) before saying it is done.

Ask the user first only when a fix changes product decisions rather than layout:
removing content or a feature, changing copy that carries legal or commercial
meaning, or changing behaviour. Layout, spacing, sizing, alignment, grouping and
wrapping fixes need no confirmation.

## The rules

### 1. One row, one height
Every control that shares a horizontal row has the same height and the same top:
buttons, selects, segmented controls, search fields, avatars, icon buttons. The row
decides the height (a token such as `--control-sm` / `--control-md`), not each
component. A composite control (segmented control, pill holding text + button) has
the row height on the outside; its inner parts subtract the padding.
*Why:* the eye reads a row as one line; a 4–8 px step makes the whole bar look broken.

### 2. Nothing floats
Text that sits in a row of controls lives inside a container of the same height
(a pill, a group with the neighbouring button), or it moves out of the row.
Stretching bare text to the row height (`line-height: 40px`) does not fix it: it
still has no edge to align to.
A loose 20 px line of text between 32 px controls is the most common "looks cheap" defect.

### 3. Shared edges
Pick a few alignment axes and put everything on them. The left edge of the page title,
the first block, the first step marker and the header content are the same x. The right
edge of the last block, the last marker and a right-aligned action are the same x.
Blocks side by side share their top and their bottom when they share a grid row.
Inside blocks that sit side by side, the last line of content ends on the same line
(subgrid, a last `1fr` row, or a footer pushed down with `mt-auto`).

### 4. No gap without a reason
A block that spans two thirds of a row and leaves the rest empty is wrong. Either it
takes the whole row, or the content reorganizes (two inner columns, or a neighbour moves
beside it). Equally, a column or sidebar that is more than half empty is too wide:
size it from its longest content plus the inset.

### 5. Nothing touches or leaks
Text never sits on the container edge, and nothing extends past it. End labels under
edge markers align with the marker edge (first label starts at the marker, last label
ends at it, middle labels centre). If a centred label would leak, change the alignment,
not the margin of the whole component.

### 6. Whole units, one rhythm
Spacing comes from the base unit (4/8 px) and its steps; gaps between groups are at
least twice the gaps inside a group; vertical gaps are whole steps, never half.
Line heights are multiples of the base. Heights of repeated items are whole units.

### 7. One place per action
"Back", "Continue", "Close" sit in the same position on every step of a flow (for
example Back on the title row, primary action in the summary or form footer).
An action placed "where there was room" breaks the reader's map.

### 8. Say it once
The same fact appears once per view. If the top bar shows "30 days of trial", the page
does not repeat it in a banner; a price line says "per Unit/month" once, not "month"
three times. A summary card that duplicates the next step can go.

### 9. It fits on a phone
At 390 px nothing scrolls horizontally. Controls are 44 px. What does not fit becomes a
square icon control at the row height (unit picker), moves into a menu (help), or
collapses (benefit lists become an accordion so the plans and the primary button share
one screen).

### 10. State is visible
A submit button stays enabled. Pressing it with something missing shows the problem
beside the field, moves focus to the first one and keeps what was typed. It is disabled
only while the request runs, and then its label says so. *Why:* a grey button gives no
reason, cannot be focused by keyboard in most browsers, and leaves people guessing which
field is wrong. Highlighting a recommended option is done with
the system's accent surface, consistently wherever that option appears.

### 11. Nothing moves by itself
Content that loads late has its place from the first paint. Only an answer to a tap may move
things, and at once. *Why:* the person was already reaching for a button, and a page that
shifts by 40 px puts another one under the finger.

## Workflow

1. **Before designing**, read the project's tokens and layout docs, then decide the
   axes: content edges, column count and gutter, the row height of each bar, the base
   unit. Write them down in one or two lines; they are the contract you will measure.
2. **Build** with shared components and tokens. Fix a size in the shared component
   (one new size variant) rather than overriding it in one screen.
3. **Measure** every changed screen with `scripts/audit.js` at three widths:
   - 1280 px (desktop),
   - the real width of the preview pane / the user's window (often ~1000–1100 px),
   - 390 px (phone), and 320 px when the screen is public.
   Also audit any state that changes layout: empty, filled, error, the other mode/tab.
4. **Fix** each issue in the code with the standard fix in
   `references/fix-playbook.md`, in this order: token → shared component → screen.
   Re-run the audit until every row is clean, then check rules 6–8 and 10 by hand and rule 11 with its script.
   Report the before/after table at the end, not instead of fixing.
5. **Lock it in**: when a rule matters for a screen, add an E2E check with
   `assets/expect-row-aligned.ts`, and record project-specific rules in the project's
   interface standard.

Do not say a screen is done while the audit still lists an issue, and do not report
alignment from a screenshot alone.

## Running the audit

Fastest: the runner opens the page in headless Chromium at several widths and
prints one table per width (exit code 1 when anything is found):

```bash
# run from this skill's folder, or give the full path to the script
node scripts/run-audit.js http://localhost:3000/page --widths 1280,1024,390
node scripts/run-audit.js ./mock.html --root main
```

It needs Playwright; if `require` fails, run it with `NODE_PATH=<project>/node_modules`.
Pages behind a login: use the in-browser method below on the signed-in tab, or pass
`--cookie name=value`. Repeat it when the app needs more than one. The cookie counts for the whole site.
When the app still sends the browser to its login, the script stops with an error: a clean
login page says nothing about the screen behind it.

In a browser you already control: `scripts/audit.js` defines
`window.gridAudit(rootSelector?, options?)`. Inject the file (devtools, the in-app
browser's JavaScript tool, or Playwright's `page.addScriptTag({ path })`; pages often
block cross-origin `fetch`, so paste it or serve it from the app's static folder for
the session) and call it:

```js
gridAudit("header")          // one bar: rule 1, 2, 9
gridAudit("main")            // blocks, edges, gaps: rule 3, 4, 5
gridAudit()                  // whole document
```

It returns `{ viewport, overflowX, rows, blocks, edges, skipped, issues }`. `issues` is the
list to fix; each entry names the rule, the elements and the numbers. Tolerances are
1 px for heights and tops, 2 px for edges, and 25 % for empty row space; pass
`{ tolerance, gapRatio }` to change them.

What it counts as a control: buttons, links, fields, segmented groups and tab lists
that have a box (fill, border, shadow, icon-only) or are block/flex controls at least
28 px tall. A boxless inline link is text and is skipped. Composite groups
(`[role=radiogroup]`, `[role=tablist]`, `[data-slot=input-group]`, `[data-composite]`)
are measured as one control; mark any other group that shares one outer height with
`data-composite`, or pass `{ composite: "<selector>" }`. Overlays (anything inside a
`position: fixed` ancestor, dialogs, menus, popovers, toasts, dev tool bars) are not
layout and are skipped; to audit a dialog, pass its selector as the root. `skipped` counts the
controls left out. A fixed box that holds the whole app (it has the `main` element, or it fills
the window with nothing behind it) is the page itself, so it is measured.

A dialog or sheet is an overlay, so audit it with its own root:
`gridAudit('[role=dialog]')`.

Validate a new setup with a positive control: insert a 40 px button and a loose
`<span>` into a 32 px bar and confirm the audit reports rules 1 and 2, then remove them.
Audit in a separate tab if the user is using the browser, and delete any file you
copied into the app afterwards.

The audit covers rules 1–5 and 9. Rules 6, 7, 8 and 10 need a read of the screen:
check them by hand against the list above. Rule 11 has its own script, because a page
that stands still when you measure it may have jumped while it loaded:

```bash
node scripts/find-shifts.js http://localhost:3000/page --click "#filter"
```

Run it on a page that loads data, fonts or images late. It uses a slow connection and an empty
cache. `--click` presses for real, so point it at demo data.

## Output format

Report every audit like this (one table per width):

| Width | Rule | Elements | Expected | Measured | Fix |
| --- | --- | --- | --- | --- | --- |
| 1280 | 1 One row, one height | top bar: switch vs icon buttons | 32 | 40 vs 32 | `SegmentedControl size="toolbar"` |
| 1280 | 3 Shared edges | form card vs summary bottom | same bottom | 742 vs 464 | stretch summary, footer `mt-auto` |
| 390 | 9 Fits on a phone | document | no x-scroll | 418 > 412 | unit picker icon-only, help into menu |

End with **Clean** (every width, no issues) or **Not clean** with the remaining rows.
When everything is clean, say which widths and states you measured.
