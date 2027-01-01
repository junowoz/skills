# Build it or install it

An agent writes a component in minutes, so "it saves time" is no longer the reason to install one. The reason is the faults that others already met, on devices you do not have.

## Look at what is there first

Read the manifest and the components folder. Something installed that does the job wins over something better that is not. A second dialog library means two ways for focus, layers and Escape to work.

## Then ask what is hard about it

| The hard part is | Examples | Do |
|---|---|---|
| The look | Card, badge, empty state, page header | Build. A library gives you its look to undo |
| A little behavior that the browser has | Dialog, details, popover, date field on a phone | Use the native element |
| Keyboard, focus, screen reader and position together | Combobox, menu with submenus, date range | Install the behavior without styles, and dress it with your tokens |
| Physics, text or numbers on every device | Drag and drop, rich text, virtual lists, maps, charts | Install |
| Your own rules | Pricing table, booking calendar with your limits | Build the rules. Install the hard piece inside it |

- Bad: a card library, because it is in every starter.
- Bad: a combobox by hand "to keep it light". It works with a mouse, and nobody tried a screen reader.
- Good: the native `<dialog>`, because the screen needs one title, one field and two buttons.

## Check before you recommend

Do it today. What you remember about a package may be two years old.

| Check | Where | Stop when |
|---|---|---|
| Still maintained | Date of the last release, answers to recent issues | Nobody answered faults in a year |
| Fits | Supported versions of the framework in its manifest | It needs a version the project does not have |
| Works for everyone | Try its own demo with the keyboard and at 320 px | Focus is lost, or it needs a mouse |
| Weight | Size of what you import, not of the whole package | It weighs more than the rest of the screen |
| License | The file in its repository | It does not allow your use |
| The right package | Open it from the project's own page and compare the exact name | The name came from memory. Packages with a similar name exist to catch that |

## Recommend one

"**X**, because the hard part is Y. It costs Z. We would leave it if W." Name the second choice in one line. If the answer is "no library", say that with the same confidence.

Adding a dependency changes the project for everyone, so say it before you install, in the same message as the reason.
