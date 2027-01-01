---
name: design-make-accessible
description: "Build, fix or review an interface so that people can use it with a keyboard, a screen reader, zoom, large text, touch or reduced motion, against WCAG 2.2 AA. Covers native elements, focus, dialogs, forms and errors, names, live messages, targets, contrast and drag alternatives. Use it when someone says 'accessibility', 'a11y', 'WCAG', 'screen reader', 'keyboard navigation', 'focus', 'aria', 'acessibilidade', 'leitor de tela', 'navegar pelo teclado' or 'accesibilidad', and for any new form, dialog, menu or custom control."
license: MIT
metadata:
  author: junowoz
  summary: "Keyboard, focus, screen reader, forms, zoom, against WCAG 2.2 AA"
---

# Make it accessible

Do the task without a mouse, and then without looking. If you get stuck, someone else does every day. The criteria are there to name the problem. The task is how you find it.

## What counts as a finding

- **Failure**: breaks a WCAG 2.2 A or AA criterion, or stops a person from finishing. Name the criterion and the task.
- **Advice**: everything else, such as a 44 px target or a tidier heading order. Say that it is advice. Mixing the two makes people ignore both.

Do not write "WCAG compliant". Say what you tested and how. An automated tool finds only part of the failures.

## The rules

### 1. Use the element that exists

`<button>` acts, `<a href>` goes somewhere, `<dialog>` interrupts, `<select>` and `<input>` ask. The browser brings the focus, the keys, the name and the high-contrast mode, and you cannot forget a part of it.

- Bad: `<div class="btn" onClick={save}>Save</div>`. No Tab, no Enter, and it is announced as plain text.
- Good: `<button type="button" onClick={save}>Save</button>`

ARIA changes what is announced and not what happens. `role="button"` on a `div` promises keys that you then have to write. Wrong ARIA is worse than none, so when in doubt remove it.

The new element should look like the old one unless the look was the fault. Reset the browser's button style (`font: inherit; border: 0; background: none`) and compare a screenshot of before and after. *Why:* a fix that changes the design gets reverted.

### 2. Always show where the focus is

Style `:focus-visible` and leave the browser's ring unless yours is at least as clear: 2 px, 3:1 against everything it touches (1.4.11). `outline: none` with no replacement leaves a keyboard user lost (2.4.7). A sticky header must not cover the focused element: give the scroller `scroll-padding` (2.4.11).

### 3. Everything that works by pointer works by keyboard

Tab moves between controls. Arrows move inside one control, such as a menu, tabs or a grid. Enter and Space activate. Escape closes the top layer only. `tabindex` is `0` or `-1`, never higher. Key maps: `references/keyboard-and-focus.md`.

### 4. Focus follows the person

- Dialog opens: focus goes in. It closes: focus returns to what opened it.
- Item deleted: focus goes to the next item, or to the list heading if it was the last.
- Route changes: update the title and focus the new `h1`.
- Never move focus because something loaded.

- Bad: after "Delete", focus falls back to the top of the page, and the person tabs through the whole menu again.

### 5. Each control has a name that matches what is seen

A label for each field. An icon button is named by its action ("Delete invoice"), not its picture ("trash"). If text is visible, the name starts with that text, because people who control by voice say what they see (2.5.3). A placeholder is not a label: it is gone at the first letter.

### 6. Errors: say, mark, take them there

The submit button **stays enabled**. On press, show each error next to its field, set `aria-invalid`, link the text with `aria-describedby` and focus the first field with an error. Mark every field that is wrong, not only the first, or the person meets the second error after fixing the first. Keep room for the message, so the button does not move under the finger. A disabled button cannot explain itself. Disable it only while the request runs. Details: `references/forms-and-messages.md`.

### 7. Color is never the only sign

Add a word, an icon or a shape (1.4.1). Text needs 4.5:1; large text (24 px, or 18.66 px bold) and the parts of a control need 3:1. Measure the real pair with the checker in `design-set-type-and-color`, or with axe or the browser's color picker if that skill is not installed.

### 8. Announce what changes elsewhere

"3 results" or "Saved" goes in a `role="status"` region that is on the page **before** its text changes. `role="alert"` is for something urgent only: it interrupts speech. A message with an action or an error stays until it is dismissed.

### 9. Leave room for fingers, zoom and time

- Targets of 24 by 24 px at least (2.5.8), and 44 px on touch as our standard. Areas do not overlap.
- Works at 320 px wide and at 200% text (1.4.10, 1.4.4). Never block zoom.
- Drag has a button that does the same (2.5.7).
- Moving content of over 5 seconds can be paused (2.2.2).
- Reduced motion keeps the state change and drops the movement: `motion-animate-ui`.

## Test in this order

1. **Keyboard**, whole task, mouse out of reach. Is focus always visible? Can you get out of each layer?
2. **Screen reader**, whole task. VoiceOver with Safari or NVDA with Firefox or Chrome. Listen for name, role and state, once each.
3. **Zoom** to 200%, then a 320 px window.
4. **Settings**: reduced motion, high contrast (forced colors), large text on a phone.
5. **Tools**: `node scripts/check-access.mjs <src>`, then axe in the browser.

Step 5 is last on purpose. A page can pass each tool and still be impossible to use.

## Report

| Severity | Where | Who is stopped, at what | Criterion | Fix |
|---|---|---|---|---|
| Blocks | `menu.tsx:31` | Keyboard users cannot open Filters | 2.1.1 | `<button>` in place of `div` |

**Blocks** is a task that cannot be finished. **Hinders** is slow or confusing. **Advice** comes last. Then list what you did not test, such as "not tested with a real screen reader".

An example: `examples/before-after.md`.
