# Lists that change

A list is a place people keep their eye on. When a row is added, removed or moved, the motion has one job: to show which row it was and where the others went.

## Rules

- **Identity comes from the data.** The key is the id of the item, never its position. *Why:* with the index as key, deleting row 2 makes the last row vanish, and focus and typed text stay on the wrong item.
- **Removing:** the row fades while the others close the gap, in the same move. **Adding:** the others make room while the row fades in.
- **Moving: no stagger.** All rows travel at the same moment. *Why:* a row that waits before moving covers another one.
- **The row that was touched is on top.** When two rows cross, the one the person moved stays visible.
- **Do not animate the first load.** Nothing changed, so there is nothing to explain.
- **Over about 50 visible changes, swap at once.** Nobody can follow 50 rows. A short fade of the whole list is enough.

## How a row moves

Measure the old place, change the order, measure the new place, put the row back with `transform`, and let it travel to zero. Layout is read twice and then never during the motion.

If the order changes again halfway, measure where the row is **on screen now**, not where it was going. Otherwise it jumps.

For a height that opens and closes, animate one grid row:

```css
.fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 200ms var(--ease-enter); }
.fold[data-open] { grid-template-rows: 1fr; }
.fold > div { min-height: 0; overflow: hidden; }
```

- Bad: `max-height: 1000px`. The time is spent on height that is not there, so closing seems to wait first.
- This does cause layout on each frame. Use it for one section, not for forty rows.

## New items while someone reads

Never push the row they are reading. Hold the scroll position and show "3 new" at the edge. When they press it, the items come in. If they are already at the top and not touching anything, insert at once.

## Reordering

The row lifts with a small shadow, the others make room before the drop, and it settles on release. The keyboard does the same: Space picks up, arrows move, Space drops, Escape puts it back. Say each step in a live region: "Invoice 12, position 3 of 9". A menu with Move up and Move down covers people who never find the handle.

## Traps

- A table row cannot leave the layout while its table stays. Fade its cells, then remove it, or animate a copy laid over it.
- A virtual list removes rows that leave the screen. Animate only rows that are visible both before and after.
- Deleting a row that has focus: move the focus first (see `design-make-accessible`).
