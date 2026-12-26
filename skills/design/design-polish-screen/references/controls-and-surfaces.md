# Controls and surfaces

## A control answers at every moment

Draw the table once per kind of control. An empty cell is a decision that nobody took.

| Moment | Button | Field |
|---|---|---|
| Rest | Looks like something you can press | Has an edge of 3:1 |
| Hover | Slightly stronger surface, only on devices with hover | Stronger edge |
| Press | Answers at once, `scale(0.97)` | |
| Focus | Ring, by keyboard | Ring |
| Working | Same width, says what it does, ignores a second press | Stays readable |
| Done | Says so, then returns to rest or changes to the next action | Quiet check, only if something was really checked |
| Failed | Says why, next to it, and can be tried again | Message below, linked |
| Not available | Reason in words, next to it | Lock and reason |
| Selected | `aria-pressed`, `aria-selected` or `aria-current`, plus a sign that is not color | |

- **Style from the attribute** (`[aria-selected="true"]`) and not from a second class. Then what is seen and what is announced cannot differ.
- **One request for one intention.** Block the second press in the code and make the server accept a repeat safely. Do not use `disabled` for this: the button loses focus.
- **The width does not change** between "Copy" and "Copied".
- **Small things press more**: 0.97 on a button, 0.98 on a card, 0.92 on a round icon. Buttons joined in a group change color only, because one that shrinks breaks the row.
- **A deletion that cannot be undone, and is small**, can ask in place: "Delete" becomes "Delete for good?" for a few seconds and then goes back. Large ones get a dialog. If it can be undone, do it and offer Undo.

## States of a screen

Empty, loading, partial, full, too full, error, no access, offline. Write them as one value (`status: "loading"`) and not as several flags: with `isLoading` and `isError` both true, nobody knows what to show.

While data is refreshed, keep the old data and mark it as updating. A blank screen loses the person's place.

## Surfaces

- **Corners inside corners**: outer radius = inner radius + the space between them. With the same radius on both, the gap looks thicker at the corner. Over about 24 px of space they are separate, so ignore this.
- **A border divides, a shadow lifts.** Choose one per surface. Both on one card is the template look. In high-contrast mode shadows vanish, so keep a transparent border.
- **A shadow has two layers**, one tight and one soft, from one light. A single large blur looks like smoke.
- **An image that meets the page** gets a 1 px inner line of black or white at 10%. A tinted line looks like dirt.
- **Center by eye**: a play triangle moves toward its point, and the side of a button with an icon needs about 2 px less.
- **Layers have names** (`--layer-menu`, `--layer-dialog`), not `z-index: 9999`.
- **A scrolling panel keeps its scroll**: `overscroll-behavior: contain`.

## Icons

One family per product. Line weight follows the text beside it: about 1.5 px next to regular text, 2 px next to medium. They take the color of the text (`currentColor`). Outline at rest and filled when active is a clear pair. An icon without a word needs to be one that everyone knows (search, close), and has a name.
