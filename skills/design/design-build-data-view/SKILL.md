---
name: design-build-data-view
description: "Design, build or fix a view with a lot of data: tables, grids, long lists, filters, sorting, selection and bulk actions, inline editing, charts, resizable panels and zoomable canvases. Covers what stays still, what the keyboard does, loading and refresh, and thousands of rows. Use it when someone says 'table', 'data grid', 'sortable columns', 'bulk actions', 'infinite scroll', 'dashboard', 'chart', 'canvas', 'zoom to cursor', 'tabela', 'lista longa', 'ordenar colunas', 'gráfico', 'seleção em massa', 'quadro infinito' or 'tabla de datos'."
license: MIT
metadata:
  author: junowoz
  summary: "Tables, long lists, charts, bulk actions, canvases"
---

# Build a data view

People come to a data view to find one thing, compare a few, or act on many. Decide which of the three this is, because each asks for a different view. Then keep their place: whatever happens, they still see what they were looking at.

## 1. Choose the form

| They want to | Use |
|---|---|
| Find one by name | List with search |
| Compare the same facts between items | Table |
| See how a number moves or relates | Chart, with the value in words |
| Act on many | Table with selection |
| Arrange in space | Canvas |
| Know one number | The number, with what it is compared to |

- Bad: a pie with nine parts and a legend. Good: nine sorted bars with their names beside them.
- Bad: a card grid for 200 invoices. The eye cannot go down a column.

On a phone, a table with more than three columns becomes a list: name, one value, state. Or the first column stays and the rest scrolls. Never smaller text. Headers go away in that list, so sorting needs a "Sort by" field. A cut name is read by opening the row, since a tooltip does not exist on touch.

## 2. Keep the shape

1. **Columns have a set width**, from the design and not from the data. Otherwise they move at each page, sort and refresh. One column takes the space that is left.
2. **Header and first column stay**, with a solid background. A shadow appears only when something is below them.
3. **Numbers to the right, in equal-width digits, with the same decimals.** Text to the left. The header follows its column. The unit goes in the header.
4. **Cut long text at the end, and give a way to read it.** Empty is "–" and not a blank, 0 or `null`.
5. **One row height.** Density changes the height and not the text size.

## 3. Sort, filter, search

- The header is a button, and `aria-sort` is on its cell. First press up, second down, third back to the original order.
- Numbers sort as numbers and "Item 10" comes after "Item 9". Empty goes last in both directions.
- **The state lives in the address**, so that Back, reload and a shared link show the same view.
- New data respects the current sort. It does not put rows back in the server's order.
- Active filters are visible and can be removed one by one. No result says what was searched and offers to clear it.

## 4. Select and act

- Real checkboxes. Shift selects a range. The top box has three states: none, some, all.
- "All" says what it means: "All 25 on this page. Select all 2,000."
- Decide what the selection does on search, sort and paging, and show it. Our default: it stays, and the bar says "12 selected, 3 not shown". *Why:* a hidden row that still gets shipped is a nasty surprise.
- Rows that cannot take the action: say how many before the press. Bad: "Mark 6 as shipped" when two are cancelled. Good: "Mark 4 as shipped. 2 are cancelled and stay as they are."
- After the action: Undo when it can be reversed. If some fail, keep those selected and say why.
- When the bar closes, focus goes back to the table, not to the top of the page.
- The action bar floats over the table and does not push it. Leave space of its height at the end of the list, or it covers the last row.
- **Row actions are always visible on touch.** On hover only where hover exists, and also on focus.
- A click on the row opens it, except on a control inside, after selecting text, or after a drag. The name is a real link, so that a new tab works.

## 5. Edit in place

The field sits exactly over the text, so nothing moves. Enter saves, Escape cancels. Save at once. If it fails, put back the old value, say why there, and offer Retry. If the project has nowhere to save yet, say so in the report and do not show "Saved".

## 6. Load and refresh

- First time: skeleton with the real columns.
- After that: **old rows stay** while new ones come, with a thin line of progress. Do not replace a table by a spinner.
- If refresh fails, keep the rows: "Could not update. Showing data from 14:02. Retry."
- Pages for looking things up (invoices, users). Endless scroll for a stream (activity, logs), and never with a footer below it.
- Over a few hundred rows, draw only what is visible: pages do this already, and are the simple way with no library. If you draw a window of an endless list, keep the row that has focus and set `aria-rowcount` and `aria-rowindex`, because a screen reader counts only what is drawn.
- While someone reads, new items wait behind "3 new" and do not push the list.

## 7. Keyboard and voice

A table that is only read stays a plain `<table>`: with links and buttons, that is enough. Use `role="grid"` only when you write all its keys (`design-make-accessible`). Announce once: "Sorted by amount, highest first", "12 selected".

## 8. Move only to explain

A sort may slide the visible rows, in 280 ms at most. One new row enters while others make room. Polling, typing in a filter and paging do not animate. Rules: `motion-animate-ui`.

## More

- Charts: `references/charts.md`
- Canvas and resizable panels: `references/canvas-and-panels.md`
- A whole case: `examples/invoices.md`

## Before you finish

- [ ] 0, 1, 25 and 5,000 rows. A name of 80 letters. A missing value.
- [ ] Column widths are equal, in pixels, when empty, loaded, sorted and refreshed.
- [ ] Copying the address and opening it shows the same view.
- [ ] Whole task by keyboard, and by touch.
- [ ] A slow and a failed refresh keep the rows, the selection and the scroll.

If the project uses a table library, keep it and set these behaviors. Do not write a table engine.
