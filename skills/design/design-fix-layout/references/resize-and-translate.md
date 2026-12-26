# When the layout has to give way, and when it must not move

Two promises: the layout survives any width, text and language, and nothing moves that the person did not move.

## Say who shrinks

In a row, icons, avatars and buttons keep their size (`flex-shrink: 0`). The text gives way (`min-width: 0`), and only then can it be cut or wrapped.

- Bad: `grid-template-columns: 240px 1fr` with a long id inside. The page scrolls sideways, because `1fr` never gets smaller than its content.
- Good: `grid-template-columns: 240px minmax(0, 1fr)`

| Symptom | Cause | Fix |
|---|---|---|
| Round avatar turns oval | It shrinks | `flex-shrink: 0` on the item |
| Ellipsis does not appear | No `min-width: 0` on the child | Add it |
| A thin sideways scroll on desktop | `100vw` counts the scrollbar | `width: 100%` |
| The bottom button hides on a phone | `100vh` ignores the browser bar | `100dvh` in an app, `100svh` for a first screen |
| Text is cut when it wraps | Fixed `height` | `min-height` |
| Anchor lands under the header | Sticky header | `scroll-padding-top` |

## Break where the content breaks

Keep the wide layout until something no longer fits, and put the breakpoint there, not at the width of a known phone. A component that lives in different places looks at its container (`@container`) and not at the window.

When space runs out, choose in this order: wrap, shorten the label, move the least used action to a menu, stack. Never make the text smaller.

What is hidden leaves a sign: part of the next card, a count, an arrow.

## Other languages

- Give text 30% more room, and short labels up to double.
- Use `margin-inline-start` and `inset-inline-end`, not left and right, so that the page can mirror.
- The order in the code is the order on screen. `order` and `row-reverse` confuse the keyboard.
- Mirror arrows that mean forward. Do not mirror a play button, a clock or a logo.

## Nothing moves by itself

A jump makes people press the wrong thing. Movement is fine when it answers a tap at once. It is a fault when data, a font or a banner causes it.

| What arrives late | Keep its place |
|---|---|
| Image, video | `width` and `height`, or `aspect-ratio` |
| Font | A fallback adjusted with `size-adjust` |
| List, card | Skeleton with the real size and count |
| Banner, notice | Reserve the space, or lay it over the page |
| Error below a field | Reserve one line |
| Number that changes | `tabular-nums` and room for one more digit |
| "Save" becomes "Saving" | Both labels in one grid cell; the longer sets the width |
| Bold on the active tab | Reserve the bold width, or mark it another way |
| Scrollbar | `scrollbar-gutter: stable` |
| Older messages on top | Hold the scroll position |

Do not hide the jump with a fade. The place was still unknown.

**Measure**: load with an empty cache, a slow connection and a slow CPU, at 390 and 1280. A `PerformanceObserver` for `layout-shift` lists what moved, and a recording shows what it misses. Then use the page: send a form with errors, copy, change a filter, wait for a notice.

## Compute the breakpoint

Two panes fit when the window is at least: smallest useful width of each + gaps + padding. For a list of 280, a detail of 480, a gap of 24 and padding of 2 × 24, that is 832 px. Write the sum beside the number. The next person can then change it without guessing.

The window decides for the frame of the app; the container decides for a component. An element cannot ask about its own size, so the container is a wrapper around it.

## Change the shape, not only the size

| Wide | Narrow |
|---|---|
| Sidebar | Rail with icons, then a bottom bar of at most five, the rest under More |
| Table | Cards with the two or three fields people compare, or a fixed first column with sideways scroll when comparing is the point |
| List with detail | One at a time, with Back that returns to the same row |
| Toolbar | The main actions, the rest in a menu |
| Dialog | Sheet from the bottom |

Test low windows as well: 390 × 500 is a phone with its keyboard open. A fixed footer there covers the field.

Ask about the pointer (`pointer: coarse`), not the width, for the size of targets. A tablet is wide and still used with a finger.

## Type and space that grow with the window

For page titles and page margins only. Controls and body text keep their size, because a button is not easier to press on a wide screen.

From 32 px at 360 to 56 px at 1280: slope = (56 − 32) / (1280 − 360) = 2.61vw, start = 32 − 0.0261 × 360 = 22.6 px.

```css
h1 { font-size: clamp(2rem, 1.413rem + 2.61vw, 3.5rem); }
```

Keep the `rem` part, or zooming the text does nothing. Keep the largest at most 2.5 times the smallest, for the same reason.

## Check all widths

Test at each breakpoint and 1 px below it, on every route, loading the page fresh each time. Include what is closed: menus, dialogs, errors. Fix what is too wide. `overflow-x: hidden` on the page, or hiding the element, only hides the fault. After a fix, look at the other widths again, and leave one automatic test that fails when the page scrolls sideways.
