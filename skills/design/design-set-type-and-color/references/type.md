# Type in detail

## A starting scale

Use it only when the project has none, then adjust to the font.

| Role | Size | Line height | Spacing | Use |
|---|---|---|---|---|
| display | 2.5rem | 1.1 | -0.02em | One per marketing page |
| page title | 1.75rem | 1.2 | -0.015em | `h1` in an app |
| section | 1.25rem | 1.3 | -0.01em | `h2`, dialog title |
| reading | 1rem | 1.55 | 0 | Paragraphs |
| control | 0.875rem | 1.4 | 0 | Buttons, fields, tables |
| small | 0.75rem | 1.4 | 0.01em | Time, caption |

Larger text needs less space between letters, because the gaps grow with it. Small capitals need more (about 0.05em). Use `em`.

On a phone reduce only the top two roles. Fluid sizes with `clamp()` need a `rem` part, or the text does not grow with zoom.

## Hierarchy

Try in this order: position and space, then weight, then size, then color. One step is enough between neighbors. A title that is larger **and** bolder **and** colored shouts.

The heading level is about structure and the role is about looks, so an `h3` can use the `control` role.

## Fonts

- One family is enough for an app. A second needs a clear job, such as code or display.
- Two similar sans-serifs look like a mistake.
- Serve `woff2` from your own domain, only with the characters you need. Check accents: ã, ç, ñ, ő.
- `font-display: swap`, with a fallback adjusted by `size-adjust`, so that the text does not jump.
- Check the license for web and app use.

Prefer the CSS property (`font-weight: 650`, `font-variant-numeric`) to the raw setting (`font-variation-settings`), because the raw one replaces all others at once.

## Characters

Real quotes (“ ”), a real apostrophe (’), an ellipsis (…), an en dash in ranges (9–17 h), and a no-break space between a number and its unit. Code keeps straight quotes. Write in normal case and use `text-transform` for capitals: a screen reader may spell out words typed in capitals.

## Languages

Set `lang`. German runs about a third longer than English. Arabic and Hebrew need `dir="rtl"` and logical properties (`margin-inline-start`). Wrap a name of unknown direction in `<bdi>`. Some scripts need a taller line, so do not fix the height of a text box.

## Details that show care

- Underline links inside text. Color alone does not mark them.
- `text-box: trim-both cap alphabetic` centers text in a button where it is supported. Check how it looks without it.
- Leave text selectable. Block it only on something that is dragged.
- Smoothing goes on the root, once, or not at all.
