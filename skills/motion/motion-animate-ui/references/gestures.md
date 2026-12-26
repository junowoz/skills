# Drag, swipe, sheet and hold

A gesture has two halves with opposite rules.

| | Finger down | Finger up |
|---|---|---|
| Who moves it | The person | Physics |
| Curve, time | None. Position is the finger's position | A spring that starts at the finger's speed |
| Mistake | Smoothing it, so it trails behind | A fixed time, so each throw ends the same way |

## Use a component first

A sheet needs focus handling, Escape, scroll inside, the keyboard and the safe area. A maintained component has solved these. Build your own when none covers the interaction. If the project already has one, keep it.

## Finger down

- Answer on contact, not on release.
- Remember where it was grabbed. Do not snap its center to the finger.
- `setPointerCapture`, so it continues outside the element. Ignore a second finger.
- Wait for about 8 to 10 px before you choose drag or scroll, then keep the choice. Set `touch-action` for the axis that you do not use (`pan-y` for a horizontal swipe).
- Write the position straight to the element's `transform`, not to component state and not to a CSS variable on the parent.
- Whatever depends on the drag (the dim behind, a scale) is computed from the same number, so that it is right halfway and in reverse.
- Past the limit, resist: move a third of the distance, less as it goes on. A hard stop feels frozen.

## Finger up

Decide from **where it would land**, not from where it was released:

```js
// speed in px/s; 0.2 s of travel is a good first value
const landing = position + speed * 0.2;
const target = nearest(snapPoints, landing);
animate(y, target, { type: "spring", stiffness: 300, damping: 30, velocity: speed });
```

So a short fast flick closes, and a long slow drag that comes back does not.

- Measure speed over the last 50 to 100 ms, not over the whole drag.
- A little overshoot is fine after a throw. After a button, none.
- It leaves on the side it came from.
- The person can catch it again while it settles.

## Hold to confirm

The bar fills with `linear`, because it shows time. 800 ms to 1.5 s, by how serious the action is. Released early, it empties in 150 ms. Add a way without holding: a dialog, or Enter twice.

## Each gesture has a button

Swipe to delete also has Delete in a menu. Reorder also has Move up and Move down. This is for people who use a keyboard, a switch or a screen reader, and for everyone who never discovers the swipe (WCAG 2.5.1 and 2.5.7).

## Check on a phone

- [ ] Real device, on the local network. A trackpad hides most problems.
- [ ] Targets of 44 px or more.
- [ ] Scroll inside a sheet works, and at its top the drag takes over.
- [ ] The system's own edge swipe still goes back.
- [ ] Reduced motion: follows the finger, then settles with no bounce.
