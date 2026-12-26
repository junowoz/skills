# Motion that can be interrupted

An animation shows a state. It never decides it. The state changes on the click, and the picture catches up from wherever it is.

## Test it like an impatient person

Use demo data. Slow the animation down to see the jump, then repeat at full speed.

1. Close it while it opens, at about a third and at two thirds. Then the other way round.
2. Press the trigger five times fast. The end state is that of the last press.
3. Go to a third tab before the second has arrived.
4. Press Escape halfway. It closes and focus returns to the trigger.
5. Click the page behind while it closes. The click works.
6. Catch a sheet that is moving. It stays under the finger.
7. Leave the page halfway. No error and no scroll lock left behind.

With a browser under your control, record `transform` and `opacity` on each frame. A jump is one frame that changes far more than those beside it.

## Causes and fixes

| You see | Usual cause | Fix |
|---|---|---|
| It snaps to fully open and then closes | Keyframes, which always begin at their first frame | A transition between two states; `@starting-style` for the first appearance |
| It starts over with each click | A `key` that changes, so the element is a new one | Keep the element, change its state |
| Clicks do nothing for a moment | A flag such as `isAnimating` | Remove the flag |
| The new view waits for the old one | Exit and entrance in line | Run both at once, with the old one out of the layout |
| The page stays blocked after closing | The overlay takes clicks while it fades | `pointer-events: none` when closing starts |
| It vanishes, or stays, after fast toggles | An old timer or end event still fires | Cancel it on each change and check the state before removing |
| It stops dead when released | A fixed time that starts at zero speed | A spring that gets the speed of the finger |

- Bad fix: disable the button for 300 ms. The jump is hidden and the app is slower for everyone.
- Bad fix: queue the clicks. The interface then plays back what the person did earlier.

```css
/* opens, closes and turns around with no JavaScript */
.menu {
  opacity: 0; transform: scale(0.96); transform-origin: var(--from, top left);
  visibility: hidden; pointer-events: none;
  transition: opacity 120ms var(--ease-enter), transform 120ms var(--ease-enter), visibility 0s 120ms;
}
.menu[data-open] {
  opacity: 1; transform: none; visibility: visible; pointer-events: auto;
  transition-duration: 180ms, 180ms, 0s; transition-delay: 0s;
}
```

A component library has its own hooks for entering and leaving states. Use those before you write your own.

## Report

| Where | Interrupted by | Result | Fix |
|---|---|---|---|
| Filter menu | Closed at a third | Jumped to open, then closed | Keyframes became a transition, `filter.css:22` |

List also what held, and what still needs a finger on a real phone.
