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
