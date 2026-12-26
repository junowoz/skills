# Inputs that do more: dates and text editors

Use a maintained component first. These rules tell you what to check in it, and what to build when none fits.

## Dates

- **Typing works.** A known date is faster to type than to find. Accept "14 mar", "14/3", "tomorrow", "next fri", and show what you understood in words: "Fri, 14 March 2026". *Why:* the person sees a mistake before it is saved.
- **Do not guess in silence.** `03/04` follows the person's region, and the words beside the field show the month.
- **A birthday is typed.** Nobody should click back 40 years.
- **The calendar keeps its height**, six weeks always. Otherwise the arrow for the next month moves under the pointer.
- **A range** shows the preview while the second day is chosen, swaps the ends when they are picked in reverse, and says its length: "12–18 Mar, 7 days". Ready ranges such as "Last 30 days" say whether today counts.
- **Days that cannot be chosen** say why on focus.
- **Keyboard**: the grid is one Tab stop. Arrows move by day and week, Page Up and Down by month, Home and End to the ends of the week.
- **Time**: show the zone when it is not the reader's own.

- Bad: three dropdowns for day, month and year.
- Good: one field with a calendar button.

How to store and print a date is in `writing-write-interface-copy`, file `data-and-languages.md`.

## Menus inside text (slash commands, mentions)

- The menu is attached to the character that opened it, not to the caret, so that it does not slide while you type. Once it has opened above or below, it stays on that side.
- Matches at the start of a word come first. With no match it closes, and the text stays as typed.
- Focus stays in the text. The menu is a listbox, and `aria-activedescendant` points to the current option.
- Enter and Tab accept, Escape closes and leaves the text. `/` inside an address or a date opens nothing.
- A mention is one piece: one Backspace removes it, and it is copied with its name.

## Toolbar on a selection

It appears after the selection is finished, not while dragging, and never covers the selected text. Pressing a button does not lose the selection (`mousedown` is prevented). There is a key to reach it, and every format also has a shortcut.

## Typing shortcuts

`- ` becomes a list. One Backspace, or undo, gives the typed characters back, because sometimes a person wanted a hyphen. Do not convert in code, in pasted text, or while an input method composes a character.

## Paste

Keep structure (headings, lists, links) and drop foreign colors, fonts and sizes. Clean the HTML with a tested sanitizer, since the clipboard is untrusted. An address pasted over selected words makes them a link. Offer plain paste.

## Blocks

One handle for each block, with a menu that also has Move up, Move down, Duplicate and Delete. The hint text appears only in the empty block with the caret. With one in each block, the page looks full of instructions.

## Check

Test with a Japanese or Chinese input method, on a phone keyboard, with a screen reader, and with undo after each automatic change.
