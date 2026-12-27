---
name: design-set-type-and-color
description: "Set up, fix or review the type and color of an interface: size scale, line height, line length, wrapping, truncation, numerals, fonts, palettes, color roles, token names, dark mode and measured contrast. Use it when someone says 'typography', 'font sizes', 'palette', 'color tokens', 'dark mode', 'contrast', 'text is hard to read', 'tipografia', 'paleta', 'cores', 'modo escuro', 'contraste' or 'tipografía', or when a project has raw hex values and random font sizes."
license: MIT
metadata:
  author: junowoz
---

# Set type and color

Type and color say what matters before a word is read. Both fail in the same way: too many values, each picked by eye, none with a job. So give each value a job and keep the set small.

For work in the junowoz identity, fonts, weights, sizes and colors come from the `junowoz/design` repository (values in `packages/tokens/src`). If you cannot read it, ask and do not guess a value. Elsewhere, use the project's own tokens and notation. This skill is about how they are built and used, and it does not choose a brand.

## Look before you change

Count the values in use: `grep -rhoE "font-size:[^;]+|text-(xs|sm|base|lg|xl|[2-9]xl|\[[^]]+\])" src | sort | uniq -c | sort -rn`, and the same for colors: `grep -rhoiE "#[0-9a-f]{3,8}\b|(rgb|hsl|oklch)a?\([^)]+\)" src | sort | uniq -c | sort -rn`. Also look for the `font:` shorthand, which hides a size. "There are 23 text sizes, 9 of them used once" explains the problem better than an opinion does.

Do not propose a new font or palette when someone asked for a fix.

## Type

1. **A size is a role.** Name it by use (`body`, `label`, `title`) and tie its size, line height and weight together. Then each text needs one decision and not three. Most apps need five to seven roles.
   - Bad: 13, 14, 15 and 16 px on one screen. The eye sees noise and no order.
   - Good: 14 for controls, 16 for reading, 20 for the section, 28 for the page.
2. **Bigger text, tighter lines.** About 1.1 for display, 1.25 for titles, 1.5 for reading. Any text that wraps to three lines needs 1.4 or more. No units, so that it follows the size.
3. **Lines of 45 to 75 characters** for reading (`max-width: 65ch`). On longer ones the eye loses the start of the next line.
4. **Reading text starts at 16 px, controls at 14, and nothing is under 12.** In `rem`, so that the person's own setting works. Fields are 16 px on touch, or iOS zooms the page.
5. **Numbers that change or line up use `font-variant-numeric: tabular-nums`.** Otherwise a timer shakes and a column of prices does not align. Numbers go to the right in a table.
6. **Plan the break.** `text-wrap: balance` on titles, `pretty` on paragraphs, `overflow-wrap: anywhere` on ids and emails. If you cut a text, give a way to read all of it, and cut the middle of a file name, because the end tells them apart.
7. **Load each weight you use.** A missing one is faked by the browser and looks smeared. Weights below 400 only above 28 px.

More: `references/type.md`.

## Color

1. **Two layers of names.** A raw color (`blue-600`) is only a value. A role (`text-muted`, `border`, `action`) points to it, and components use only roles. Dark mode then changes roles and touches no component.
   - Bad: `color: var(--border)` because that gray looked right. The day borders get lighter, the text goes too.
2. **Most of the screen is neutral.** One accent marks what can be done. If five things are blue, blue says nothing.
3. **One main action per view is filled.** The rest are quiet.
4. **One color, one meaning.** Red is danger or a loss everywhere, or nowhere. Keep the accent clearly apart from status colors.
5. **Build a ramp by lightness, not by eye.** In OKLCH, hold the hue, step the lightness, and let the chroma peak in the middle. Make only steps that a role needs.
6. **Dark mode is a second design.** Not the light one inverted: a dark gray and not pure black, text a little below white, less vivid accents, and raised surfaces that get lighter, because shadows do not show.
7. **Measure contrast on the real background.** Never estimate. 4.5:1 for text, 3:1 for large text and for the edges and icons people need. A color with transparency has the contrast of the mix.

More, with role names: `references/color.md`.

## The checker

```bash
node scripts/check-contrast.mjs "#6b7280" "#ffffff"          # one pair
node scripts/check-contrast.mjs --pairs pairs.json           # many, exit 1 if one fails
node scripts/check-contrast.mjs "#8a94a6" "#ffffff" --ui     # field border, icon, focus ring: 3:1
```

It accepts hex, `rgb()` and `oklch()`, and mixes transparent text with its background. `pairs.json` is a list of `{ "name", "text", "on", "large", "ui" }`. Keep it in the repository with one line for each pair that the product uses, in light and dark.

If a pair fails, report the pair, the number and the nearest lightness that passes, which the script prints. The change of a brand color is the owner's choice.

## Before you finish

- [ ] No raw color or one-off size in a component.
- [ ] Each pair of text and background was measured, in both themes.
- [ ] Tried with a long name, a long word, and text 30% longer.
- [ ] Tried at 200% text size, and separately at 320 px wide. They break different things.
- [ ] In grayscale, the main action and the states are still clear.
