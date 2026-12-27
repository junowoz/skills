# The checker: scripts/ui-check.mjs

Static, regex and light-parser based. Node 18 or newer. No dependencies, no network, reads files only, never writes. Run the tests with `node --test scripts/test/ui-check.test.mjs scripts/test/measure.test.mjs` (give the files; `node --test scripts/test/` treats the folder as a file and fails). The scan follows symlinks through `statSync`, which is fine for read-only use.

## Run

```
node scripts/ui-check.mjs [paths...] [--config file.json] [--json] [--max-warnings N]
node scripts/ui-check.mjs --list-rules
node scripts/ui-check.mjs --print-config
```

With no `--config` it reads `ui-check.config.json` or `.ui-check.json` in the current folder. Paths in the output are relative to the folder you pass (or the current folder for a single file).

Exit codes: `0` clean, `1` at least one error (or any warning when `failOn` is `warn`, or more warnings than `--max-warnings`), `2` bad usage, unreadable config or missing path.

## Rules

| Rule | Default | What it flags |
|------|---------|---------------|
| `spacing-off-scale` | warn | padding, margin, gap in CSS, inline styles, css-in-js and Tailwind (`p-5`, `gap-[13px]`) outside the `spacing` list. Values under 1 px are ignored |
| `font-size-off-scale` | warn | `font-size`, `fontSize`, `text-lg`, `text-[15px]` outside `fontSizes` |
| `font-weight-off-scale` | warn | weights outside `fontWeights` (`700`, `bold`, `font-bold`) |
| `color-literal` | warn | hex colours anywhere outside token files and token blocks; `rgb()`, `hsl()`, `oklch()` in colour properties |
| `radius-literal` | warn | `border-radius` in px or rem, and `rounded-[7px]`, unless in `radiusLiteralsAllowed` |
| `shadow-literal` | warn | `box-shadow` that is not a `var()` or `none`, and `shadow-[...]` |
| `raw-control` | off | `<button>`, `<select>`, `<textarea>` (configurable tags) in `.tsx` and `.jsx` outside the `allow` globs. Turn it on in projects with a shared control module |
| `missing-label` | error | `<input>`, `<select>`, `<textarea>` with no label, `aria-label`, `aria-labelledby` or `title`; icon-only `<button>` with no name; `<img>` with no `alt` |
| `vague-copy` | warn | strings and text such as "Submit", "OK", "Click here", "Learn more", "No results", "Are you sure", "Something went wrong", "Oops"; an emoji alone or at the start of text, used as an icon |
| `manual-format` | warn | `toFixed`, `getMonth()` and friends, `toLocaleDateString()` with no arguments, thousands-separator regex, currency symbol glued to a number; in page text, an amount with no separator (`$18240`), one decimal (`$12.5`) or a raw date (`2026-05-28`). Skipped as machine formats: `toFixed` in SVG paths, coordinate pairs, `points`, `viewBox`, or wrapped in `Number(...)`; date parts joined with `padStart`, `-` or `T` (ISO or keys) |
| `manual-plural` | warn | `n === 1 ? 'item' : 'items'` style ternaries, and `item(s)` in text. Separate so a team can adopt it on its own (it blocks translation) |
| `focus-outline-removed` | error | `outline: none` or `0` (CSS, inline style, Tailwind `outline-none`) when no ring is set in the same block or class list, and no sibling `:focus-visible` rule for the same selector sets `box-shadow` or `outline`. Containers focused by script (selector with `dialog`, `modal`, `popover`, `drawer`, `sheet`, `overlay`, `tabindex`, `main`) are skipped |
| `native-dialog` | error | `alert(`, `confirm(`, `prompt(` and the `window.` forms. Methods named like them are skipped |
| `clickable-non-control` | error | `<div>` or `<span>` with `onClick` and no `role`, no key handler, no `aria-hidden`, and no `stopPropagation` or `preventDefault` in the handler |
| `transition-all` | error | `transition: all`, `transition-property: all`, `transition-all`, and the same in style objects |
| `reduced-motion` | error | animation (`@keyframes`, `animation`, `animate-*`, transform transitions, motion libraries) in a project with no `prefers-reduced-motion` handling; with a handler elsewhere but no global reset, files that have motion and no guard of their own are flagged |
| `fixed-width` | error | `width`, `min-width`, `flex-basis` above `maxFixedWidth` px with no `max-width` in the same block (not inside a `min-width` media query), `width: 100vw`, `w-[480px]`, `w-screen` |

## Config keys

All optional. Arrays replace the default, they do not merge. `rules` and `rawControls` merge key by key.

| Key | Meaning |
|-----|---------|
| `extensions` | File types to scan |
| `ignore` | Globs to skip (`**` crosses folders, `*` does not) |
| `tokenFiles` | Globs of files that define tokens, and only those. Never list a main stylesheet that also holds components: every literal in it would be hidden |
| `tokenSelectors` | A CSS block whose selector contains one of these is a token block |
| `spacing`, `fontSizes`, `fontWeights` | The scales, in px or weight numbers |
| `radiusLiteralsAllowed` | Radius px values that are fine as literals (pill 999, 0) |
| `maxFixedWidth` | Width in px above which a fixed width is reported |
| `rawControls` | `tags` to flag and `allow` globs |
| `vagueExact`, `vaguePhrases` | Whole strings (case sensitive) and phrases (case insensitive, contained) to flag |
| `rules` | Per rule: `"off"`, `"warn"` or `"error"` |
| `failOn` | `"error"` (default) or `"warn"` |

## Suppress one case

Put a comment on the same line or the line above, with optional rule ids:

```
/* ui-check-ignore radius-literal */
// ui-check-ignore
{/* ui-check-ignore color-literal */}
```

Write why in the pull request, not in the comment. Prefer a config change over many suppressions.

## CI

```
node <skill folder>/scripts/ui-check.mjs app/src --config ui-check.config.json --max-warnings 0
```

Start with `failOn: "error"`. When the warnings are fixed, set `--max-warnings 0`. To adopt it in an old codebase, set the noisy rules to `warn`, record the count, and let CI fail only when the count grows.

## What it cannot do

- It does not see rendered output: contrast, alignment, hierarchy, overflow caused by content, or whether a design is good. Use the steps and the rubric for those.
- Vague copy and label checks read string literals and JSX text, so strings built at run time or loaded from a server are not seen.
- Components that supply a label themselves (a `<Field label="...">` wrapper) are recognised when the wrapper is capitalised and has a `label` prop; other patterns may be reported by mistake. Silence them with the comment above.
- Colour literals in data (a palette a user can pick from) are reported as colours. Put those files in `tokenFiles` or suppress them.
- It does not follow imports, so a motion guard imported from another file counts only if that file is scanned.
- Tailwind classes assembled from variables are not seen. Dynamic style objects are partly seen.
- A width in a plain data object is reported only when "style", "css" or "sx" appears just before it.
- Regex based, so it can miss odd formatting and can flag odd code. Treat each finding as a lead to read, then decide.

## Build the config from the project's tokens

Do not rely on the defaults. They are our starting scale (spacing 0 to 128, sizes 12 to 48, weights 400 and 600). Read the project's token file, copy its scales into `ui-check.config.json`, and run. Worked example, from a real project's stylesheet (spacing `--s0..--s6`, sizes `--t-*`, weights `--w-regular` and `--w-strong`):

```json
{
  "spacing": [0, 4, 8, 12, 24, 32, 48],
  "fontSizes": [12, 14, 16, 24, 32],
  "fontWeights": [400, 600],
  "radiusLiteralsAllowed": [0, 1, 2, 4, 6, 12, 999],
  "tokenFiles": ["**/theme.*", "**/tokens.*"],
  "rules": { "raw-control": "warn" }
}
```

With that project's own scale 16 and 40 px spacing are reported; with the defaults they pass silently.

## Tuning run (a production React app, read only)

Run on 532 files in about 0.4 s. Nothing was written to the repository.

| Step | Findings | Errors | Notes |
|------|----------|--------|-------|
| First pass, `input` counted as raw control | 553 | 60 | 240 raw controls, 43 missing labels, 17 fixed widths, 14 vague strings |
| After first tuning, default config | 241 | 2 | raw-control off by default |
| After review fixes, default config (3 new rules, plural split, machine-format skips, weights 400 and 600) | 260 | 38 | 32 removed outlines and 4 clickable non-controls are new errors |

Counts by rule after review fixes: shadow-literal 85, manual-plural 60, manual-format 49 (toFixed 27, toLocale 10, date parts 10, regex 2), focus-outline-removed 32, color-literal 12, spacing-off-scale 10, clickable-non-control 4, vague-copy 3, radius-literal 2, fixed-width 2, font-weight-off-scale 1. `native-dialog`: 0 (a plain search for `alert(`, `confirm(` and `prompt(` finds no call either; looser searches only hit names such as a `confirm` prop). With the example config in this folder: 276; with the project config above and `raw-control` on: 275 (16 raw controls).

What the tuning changed, and why:
- `input` is not a raw control by default (224 hits, mostly `type="file"` and inline inputs a project may allow).
- File inputs, `hidden` inputs and inputs inside a capitalised wrapper with a `label` prop are not reported as unlabelled (43 to 0).
- `min-width` on tables and scroll containers is not reported (17 to 2 fixed widths); width in plain data objects needs a style context.
- "Yes", "No" and "Error" were removed from the vague list: they are data values as often as button labels.
- Sub-pixel spacing (under 1 px) is ignored. Default spacing no longer includes 1 and 2 px.
- Machine formats are skipped: 18 date and 7 `toFixed` hits that built ISO keys or SVG coordinates (non-plural `manual-format` hits 74 to 49).
- Plurals have their own rule id.

Remaining leads are real, with two known soft spots: a decimal string made for a form field (`(minor / 100).toFixed(2)`) cannot be told from display formatting by a static scan, so suppress it with a comment; and `focus-outline-removed` includes fields styled to read as plain text (an inline title input, for example) where the removal is a decision, so check each one. Roughly the 32 removed outlines and 4 clickable elements need a person to decide; the 60 plurals are all real in the sense that they block translation.
