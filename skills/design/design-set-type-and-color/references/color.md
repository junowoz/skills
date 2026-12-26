# Color in detail

## Roles

Start with these. Add one only when no existing role is honest.

| Role | For |
|---|---|
| `surface`, `surface-raised`, `surface-sunken` | Page, card or dialog, well or table head |
| `text`, `text-muted`, `text-on-action` | Main, secondary, on a filled button |
| `border`, `border-strong` | Divider, edge of a field (3:1) |
| `action`, `action-hover`, `action-quiet` | Filled, its hover, tinted background |
| `focus` | The ring |
| `danger`, `warning`, `success` and their `-quiet` | Status text and icon, tinted background |

Name the job and never the place or the hue. `sidebar-gray` is wrong as soon as it is used in a footer or turns blue.

Placeholder and disabled text: a placeholder still needs 4.5:1 because people read it. Disabled text is exempt, but keep it readable.

## Build a ramp

1. Take the brand color in OKLCH and keep the hue.
2. Set lightness for each step from what it does. As a guide: page tint 0.97, hover 0.94, border 0.88, icon 0.65, filled button 0.55, text 0.35.
3. Chroma is highest in the middle and falls toward both ends. Light tints with high chroma look dirty.
4. Yellows need a hue shift toward orange when they get dark, or they turn olive.
5. Check that sRGB can show each step. Put a wider color inside `@media (color-gamut: p3)` with the sRGB one first.
6. Tint the neutral slightly with the brand's hue (chroma about 0.005 to 0.01), or keep it pure. Do not mix warm and cool grays.

HSL lightness lies: yellow and blue at 50% are far apart to the eye. That is why the ramp is not built there.

## Dark mode

| Part | Light | Dark |
|---|---|---|
| Page | near white | lightness 0.15 to 0.20 |
| Raised | white and a shadow | one step lighter, with a thin border |
| Text | near black | about 0.93 |
| Accent | as it is | lighter, with less chroma |
| Tinted status | light tint, dark text | dark tint, light text |

Set `color-scheme`, so that scrollbars and fields follow. Use one switch, a class or the media query, not both. Load the theme before the first paint, or it flashes white. Check images and logos on the dark surface.

## Contrast traps

- Muted text on a tinted row: it passed on white and fails here.
- White text on a mid yellow, green or orange.
- Text on a photo: measure the lightest area behind it. Add a scrim, not a shadow.
- Hover and selected states, which nobody measures.
- To repair a pair, change the lightness. The hue barely changes contrast.

## Status and charts

Status is color and a word. In a chart use a different lightness as well as a different hue, label lines directly, and check in grayscale. Profit and loss colors follow the market: in some countries red means up.

## Gradients

Interpolate `in oklab`; use `in oklch` if the middle turns gray. A gradient behind text needs contrast at both ends.
