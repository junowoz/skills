# Take motion out

Motion is added one piece at a time, and each piece looks fine alone. The sum is a product that feels slow. Here the question turns around: each animation has to say why it stays.

## Put each one on trial

List them (the search in `review.md`), most seen first. The first line that is true decides.

| It is | Do |
|---|---|
| Started by a key, or seen all day | Remove |
| On numbers, text or a chart that someone reads, and the value did not change | Remove |
| A reveal on each section while scrolling | Remove. Fast readers wait for text that is already there |
| A loop on something that is not working | Remove the loop, keep its still state |
| In a daily place, and nobody can finish "It moves so that the person knows ___" | Remove |
| Useful, but seen many times a day | Reduce: color or opacity only, 150 ms or less |
| Useful, but over 300 ms | Shorten |
| A bridge between two states that would confuse without it | Keep, and write down why |

Removing all of it is also a mistake. A panel that replaces another with no sign makes people look for what they had.

Only take away in this pass. Do not retune a curve or add a better effect: the person could no longer tell what made it faster. The one thing you may add is the reduced-motion path of what stays. List what is badly built for later.

## What breaks when you cut

An animation is often holding something else. Look for these before you delete.

| Hidden behind it | What happens | Do |
|---|---|---|
| A start at `opacity: 0`, moved off or scaled down | The element never appears | Delete the start state in the same edit |
| Code that waits: `transitionend`, `onExitComplete`, a `setTimeout` as long as the motion | It waits for ever, or pauses for nothing | Run it at once, where the state changes |
| Focus moved after the motion | The keyboard stays on the closed panel | Move the focus when it opens or closes |
| `layout` or a measured move that covers a jump | The jump is now visible | Keep it, and report the jump as a layout fault |
| A test that waits for a class or a time | The test fails or gets slow | Change the test too |

- Bad: delete `@keyframes appear` and leave `.card { opacity: 0 }`. The page is blank, and only with a cold cache does anybody notice.
- Good: delete both, reload with the cache off, and look at the page before any scroll.

## Clean up, then prove

Delete the keyframes, variants, wrappers and imports that nothing uses. If the motion library has no use left, propose removing it and let the person decide, because it changes the lockfile.

Search for each removed name: no result. Then open and close each changed thing by mouse and by keyboard, and reload.

Report in three lists: removed or reduced (place, what it was, the line that decided), kept and why, and found but not touched.
