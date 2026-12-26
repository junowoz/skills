# Timing, curves and perceived speed

## Why 300 ms

A person acts again as soon as the screen lets them. Up to about 100 ms an answer feels like their own doing. Near 300 ms they still wait for one movement; beyond it they wait for the interface. So 300 ms is the limit for anything scripted, and most things need half.

**One rule in place of several.** Some guides allow 400 to 500 ms for sheets and toasts. We do not. A sheet that opens in 280 ms with a fast start covers the same distance and gives the screen back sooner.

**Exceptions, and only these:** a spring after a drag (it has no fixed time), a hold that measures time, a rare celebration (up to 800 ms, never blocking), decoration on a marketing page, and a picture that explains something.

## Curves

| Situation | Curve |
|---|---|
| Arrives, or answers a tap | `--ease-enter` |
| Moves from one place to another on screen | `--ease-move` |
| Leaves by itself, such as a toast that times out | `--ease-exit`, short |
| Color only | `--ease-enter`, or `linear` when under 150 ms |
| Spinner, progress, hold | `linear` |

The keywords `ease` and `ease-in-out` start gently. That is right for a train and wrong for an answer.

Compare two curves at the same time value before you make something shorter. Often the time was fine and the start was slow.

## Springs

A spring has no end time. It has a target, and it keeps its speed when the target changes. Use one where a hand is involved or where the motion can be redirected.

| Use | Stiffness / damping (Motion, mass 1) |
|---|---|
| Sheet, tray, morph | 300 / 30: almost no overshoot |
| Toggle, thumb, small control | 400 / 28 |
| Playful release, once per screen | 400 / 14 |

Overshoot needs a cause. A card that was thrown may overshoot. A dialog opened by a button may not, because nothing pushed it. On money screens nothing bounces.

A spring that feels wobbly needs more damping. One that feels heavy needs more stiffness.

## Making a wait feel shorter

First make it shorter. Then:

1. **Answer on press**, not on release: `scale(0.97)` in 100 ms.
2. **Show the result before the server agrees** when it almost always does: a tag, a like, a reorder. If it fails, go back, say so next to the item and offer Retry. Never for payments, for deletions that cannot be undone, or for things someone else acts on.
3. **Wait 150 to 300 ms before you show a wait.** Then keep the indicator for at least 300 ms, or it flickers.
4. **Known shape: skeleton. Unknown: spinner. Longer than about 5 s: progress in words** ("Reading page 3 of 12").
5. **A spinner turns once in 500 to 700 ms.** Slower looks tired.
6. **Load on intent**: start fetching when the pointer rests on a link or the finger goes down.
7. **Tooltips**: the first waits about 300 ms so that it does not appear by accident. While one is open, its neighbors appear at once.
8. **Do not move the page under a finger.** Reserve the space of images, ads and late content. A button that shifts by 40 px gets the wrong tap.

- Bad: Save shows a full-screen loader for 180 ms.
- Good: the button says "Saved" at once; if the save fails, the row says "Not saved" with Retry.
