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

In plain JavaScript this needs one element for each id that survives the change. A list rebuilt with `innerHTML` has nothing left to move, so make that change first.

```js
// rows: Map of id to element. change() edits the DOM and keeps the elements.
function moveRows(list, rows, change) {
  const top = (el) => el.getBoundingClientRect().top - list.getBoundingClientRect().top;
  const before = new Map([...rows.values()].map((el) => [el, top(el)])); // where they are now, even halfway
  change();
  const moved = [...rows.values()].filter((el) => before.has(el) && !el.matches(".leaving"));
  for (const el of moved) { el.style.transitionProperty = "opacity"; el.style.transform = "none"; } // a running fade goes on
  const shift = moved.map((el) => before.get(el) - top(el));
  moved.forEach((el, i) => { el.style.transform = `translateY(${shift[i]}px)`; });
  list.offsetHeight; // apply the starting places
  for (const el of moved) { el.style.transitionProperty = ""; el.style.transform = ""; }
}
```

- **The row that leaves** goes out of the layout (`position: absolute` at its old `top`), becomes `inert` and fades. Remove it when its animations end, and only if it is still leaving: Undo may have called it back. Undo reuses the same element.
- **The card around the rows shrinks at once.** With `overflow: hidden` it cuts the rows that are still travelling up. Put the bottom edge on the last row, or, when the list is short, let the leaving row close its own height, as below. Put the row's padding and border on the inner element, because padding outside it stays open at `0fr`. The row fades and closes together, and is removed at the end. With reduced motion it fades and is removed, with no closing.
- Record the frames once. `transition-property: none, opacity` is invalid CSS, is ignored in silence, and the rows jump.

If the order changes again halfway, measure where the row is **on screen now**, not where it was going. Otherwise it jumps.

For a height that opens and closes, animate one grid row:

```css
.fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 200ms var(--ease-enter); }
.fold[data-open] { grid-template-rows: 1fr; }
.fold > div { min-height: 0; overflow: hidden; }
```

- Bad: `max-height: 1000px`. The time is spent on height that is not there, so closing seems to wait first.
- This does cause layout on each frame. Use it for one section or one row of a short list, not for forty at a time.

## New items while someone reads

Never push the row they are reading. Hold the scroll position and show "3 new" at the edge. When they press it, the items come in. If they are already at the top and not touching anything, insert at once.

## Reordering

The row lifts with a small shadow, the others make room before the drop, and it settles on release. The keyboard does the same: Space picks up, arrows move, Space drops, Escape puts it back. Say each step in a live region: "Invoice 12, position 3 of 9". A menu with Move up and Move down covers people who never find the handle.

## Traps

- A table row cannot leave the layout while its table stays. Fade its cells, then remove it, or animate a copy laid over it.
- A virtual list removes rows that leave the screen. Animate only rows that are visible both before and after.
- Deleting a row that has focus: move the focus first, to the next row, or to the field that adds rows when the list is empty.
