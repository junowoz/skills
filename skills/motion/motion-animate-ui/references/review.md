# Review motion

Review what is there. Do not add motion in a review.

## Scope

- **A change**: the animations in the diff and what they touch.
- **An app**: list each animation with file, trigger, properties, time and how often people see it. Then sort by frequency. A bad menu used 50 times a day comes before a bad welcome screen.

Search: `transition`, `animation`, `@keyframes`, `animate`, `motion.`, `spring`, `duration-`, `requestAnimationFrame`, `isAnimating`. Run `scripts/check-motion.mjs`.

## What stops a change

1. Motion on a keyboard action or on something used all day.
2. A click that is lost or ignored, or a jump when interrupted.
3. No reduced-motion path for something that travels, scales or shakes.
4. A slow start on an answer to a tap.
5. A gesture with no button.
6. Layout properties animated on a busy screen, when `transform` would do.

## What is worth a comment

- Over 300 ms with no reason from `timing.md`.
- Arrives from `scale(0)`, or from the wrong side.
- A popover that grows from its center.
- Staggered rows; panel and content that enter apart.
- Leaving takes as long as arriving.
- Hover motion that touch devices also get.
- New numbers beside existing tokens.
- A bounce with no cause.

## Prefer the smaller fix

Delete. Shorten. Change the curve. Correct origin or direction. Make it interruptible. Move it to `transform`. Only then add something.

## Also look for what is missing

Name at most three places where a change confuses people because it happens at once: an item that disappears from a list, a panel that replaces another, a save with no sign. For each, write the sentence from decision 2. No sentence, no suggestion.

## Output

| # | Severity | Where | Now | Change | Why |
|---|---|---|---|---|---|
| 1 | Stops | `menu.tsx:40` | Opens with Ctrl K in 250 ms | No animation | Used all day, from the keyboard |
| 2 | Comment | `card.css:12` | `transition: all 400ms` | `transform 150ms var(--ease-enter)` | Hover; `all` also animates layout |

Then: a verdict (**ship** or **not yet**, with the rows that decide), what is good and should stay, and what you could not judge from code. Do not invent findings to fill the table. "No findings, checked 14 animations" is a complete review.
