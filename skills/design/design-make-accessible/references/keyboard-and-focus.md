# Keyboard and focus

## Keys people expect

| Control | Keys |
|---|---|
| Button | Enter, Space |
| Link | Enter |
| Dialog | Tab stays inside, Escape closes |
| Menu | Enter or Down opens, arrows move, Escape closes and returns, a letter jumps |
| Tabs | Left and Right move, Tab goes into the panel |
| Combobox | Typing filters, Down enters the list, Enter picks, Escape closes the list first and only then clears |
| Radio group | One Tab stop, arrows move and select |
| Slider | Arrows by one step, Page Up and Down by ten, Home and End |
| Grid | One Tab stop, arrows by cell |
| Accordion | Each header is a button with `aria-expanded` |

Check the details in the ARIA Authoring Practices Guide (w3.org/WAI/ARIA/apg) before you write a custom one. If a tested component library does it, use that.

**One Tab stop per group.** The current item has `tabindex="0"` and the rest `-1`, and arrows move both. Otherwise a toolbar with 12 icons costs 12 presses. If focus has to stay in the text field, as in a combobox, use `aria-activedescendant`.

## Dialog

```html
<dialog aria-labelledby="t">
  <h2 id="t">Delete this invoice?</h2>
  <p>The client can no longer open its link.</p>
  <button autofocus>Cancel</button>
  <button>Delete invoice</button>
</dialog>
```

Open it with `showModal()`. The page behind becomes inert and Escape works. Return the focus yourself if the trigger may be gone. Put first focus on the first field, or on the safe button when the dialog destroys something. For a long text, focus the heading (`tabindex="-1"`).

## Layers

Escape closes one layer at a time. A menu inside a dialog closes first. A tooltip opens on focus as well as hover, stays while the pointer is on it, and closes with Escape (1.4.13).

## Shortcuts

Single-letter shortcuts can be turned off or changed, or work only with focus inside their area (2.1.4), because voice control types letters. Do not take keys that the browser or the screen reader uses.

## Skip and order

The first Tab stop is "Skip to content" when a menu repeats on each page. Order in the DOM is the order on screen; `order` and `row-reverse` change only the picture. One `main`, and headings that read as a table of contents.

## Where focus goes

Focus must never fall to the page body. From there a screen reader starts again at the top.

| What happened | Focus goes to |
|---|---|
| A dialog or menu closes | The control that opened it, as closing starts, not when the motion ends |
| That control was drawn again | The new copy, found by its id |
| That control is gone | The next item, then the previous one, then the heading of the region |
| A row is deleted | The next row, or the previous if it was the last, or the empty state. Move it **before** you remove the row |
| A new page in the same app | Its `h1` with `tabindex="-1"`, and the title of the document changes |
| Back | The link that was used, with the old scroll position |
| Form sent with errors | The first field with an error |
| Content loads into the page | Nowhere. Announce it |

While you develop, log a warning when `document.activeElement` becomes `body` after an action. It finds most of these faults for you.

- Bad: a trap written by hand that listens to Tab. It fails with a screen reader's own cursor.
- Good: `showModal()`, or `inert` on everything behind.

## Shortcuts in an app

- They do nothing while someone types in a field or composes a character (`event.isComposing`).
- `Cmd` on Apple, `Ctrl` elsewhere, and the label shows the right one. Leave the browser's own alone (`Cmd+L`, `Cmd+T`, `Cmd+W`).
- Holding a key repeats a movement, never an action: ignore `event.repeat` for delete or send.
- A destructive shortcut offers undo.
- `?` opens a list, and menus show the key beside the action, so people learn it where they already are. Also set `aria-keyshortcuts`.
