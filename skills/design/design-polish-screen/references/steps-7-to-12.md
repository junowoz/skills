# Steps 7 to 12: data, words, motion, phone, worst case, critique

## 7. Data and numbers

- Format with the platform, never by hand: `Intl.NumberFormat` (numbers, percent, currency, units), `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`, `Intl.ListFormat`, `Intl.PluralRules`. Pass the person's locale. `toFixed`, string-glued currency symbols, thousands regexes and `n === 1 ? "" : "s"` are findings.
- Money is stored as integer minor units and formatted at the edge. Show the currency code or symbol with every amount. Never sum different currencies.
- Same decimals down a column. Align quantities (amounts, counts) to the end edge with tabular figures. Text, dates and statuses align to the start edge.
- Never truncate a number, an amount or a date. Give them the room.
- Missing value: a single dash character chosen by the project in tables, or omit the line. Never `undefined`, `NaN` or `null` on screen. Zero is a value, not an empty cell.
- Dates: absolute for records ("12 Mar 2026"), relative only for recent activity and with the absolute value on hover or in a title. State the time zone when it matters.
- Units are shown once per column header or once per figure, not repeated per cell unless they differ.
- Say what is hidden: "3 hidden by filters", counts that match the list.

Done when: no `toFixed`, hand-made date or plural remains in rendered output, and a Brazilian and an English locale both read right.

Before: `` `${price.toFixed(2)} USD` `` and `n + " item" + (n === 1 ? "" : "s")`.
After: `new Intl.NumberFormat(locale, {style: "currency", currency}).format(price)` and a plural message through `Intl.PluralRules`.

## 8. Words

- Every string a person reads lives in one copy file or catalogue per product, grouped by screen. One word per thing across the product (if it is "space" in the menu it is not "workspace" in the toast).
- Buttons start with a verb and name the object: "Save draft", "Delete project". Never "Submit", "OK", "Yes" and "No" as dialog buttons.
- Errors say what failed and what to do, next to where it failed: "Choose a password with at least 8 characters". No "Oops", no "Something went wrong", no blame, no exclamation marks.
- Confirmations name the action and the object, and state what is lost. No "Are you sure?". For an account or a workspace, ask for the name to be typed.
- Empty states say what the place is and give one next action. A filtered empty state names the query and offers "Clear filters".
- Labels in sentence case, one policy per element type. Toggles describe the ON state ("Send read receipts").
- Links describe the destination. No "Click here", and two "Learn more" on one page are suffixed.
- Cut "please", "successfully", "just", "simply". Write short plain sentences with no idioms, so translation holds.
- Build strings whole with placeholders, never from fragments around a variable.
- Voice follows the stakes: warm for success, neutral for routine, calm and plain for errors, explicit for data loss.

Done when: every button, error, empty state and confirmation passes the list above and the checker reports no vague copy.

Before: "Oops! Something went wrong." with an "OK" button.
After: "Unable to save. Check your connection and try again." with "Try again" and "Cancel".

## 9. Motion

- First question: should it move at all? Keystrokes, row hovers and content behind a tab change instantly, or fade 150 ms or less. A menu opened many times a day skips its opening animation. Removing an animation is a valid fix.
- Motion explains: where something came from, what changed, what is connected. It never carries the only signal. Leave a static cue (colour, icon, label) behind.
- Read the project's motion tokens first (durations, ease, press scale, pane motion). The project wins. Our starting points, only where it is silent: 100 to 150 ms hover and press, 150 to 200 ms menus and popovers, 200 to 300 ms dialogs and side panels, and 300 ms as the ceiling, because a person who uses a dialog all day waits for every extra frame. Exit is shorter than enter (about two thirds). Depth is in `motion-animate-ui`.
- Easing: ease-out for enter, exit and state change (for example `cubic-bezier(0.16, 1, 0.3, 1)`). Linear only for loops. Springs only for things with weight (a sheet, a drag), with no bounce for interface.
- Travel only far enough to show direction: 4 px for a text swap, 8 px for a page, 8 to 32 px for menus.
- Scale from the trigger, not from the centre. Popups enter from about 0.96, large panels from about 0.98.
- Animate `transform` and `opacity`. Name every property in `transition-property`, never `all`.
- Reduced motion: a global reset (`@media (prefers-reduced-motion: reduce)` setting animation and transition durations to about 0) or a gate per animation. Replace movement with a short fade rather than nothing where state change needs a cue.
- Looping or long animations stop off screen and in a hidden tab, may pause on hover or focus, show one still frame under reduced motion. No pause or play buttons.
- Panels that hide or show use the product's one shared pane motion, never a new one.
- Replay what you built at one tenth of the speed to see the flaws, then at full speed.

Done when: the checker reports no `transition: all` and no unguarded animation, and each animation was replayed slowed and with reduced motion on.

Before: `transition: all 0.5s`, a bounce on every button, no reduced-motion rule.
After: `transition: transform 150ms var(--ease-out), opacity 150ms var(--ease-out)` plus one global reduced-motion reset.

## 10. Phone

- Test at 320, 390, 768, 1280 and 1920 px, and at 200 percent zoom. Content must reflow at a 320 CSS px width without sideways scrolling, except data tables, maps and similar, which scroll inside their own container (WCAG 2.2 SC 1.4.10, confirmed at source).
- Touch: targets 44 px (reported by Apple's guidelines; WCAG 2.5.8 floor is 24 px, confirmed at source). 8 px between targets. No feature that needs hover.
- Text fields use 16 px font size on phone, or iOS Safari zooms the page on focus (reported by developers, verify on a device).
- Fluid, not fixed: no `width` in px above about 320 without `max-width: 100%`. No `100vw` (it includes the scrollbar). Use `100dvh` for full-height panes, and keep the main action in stable chrome because the keyboard resizes only the visual viewport.
- Safe areas: `viewport-fit=cover` plus `env(safe-area-inset-*)` for bars and sheets.
- Hover styles only inside `@media (hover: hover) and (pointer: fine)`.
- Dialogs become full screen or bottom sheets on phone. Side panels become drawers, one at a time. Wide tables scroll sideways inside their container, or collapse to stacked rows.
- Set `min-width: 0` on text children in flex rows and `minmax(0, 1fr)` on grid tracks, or long words push the layout wide. Icons and avatars get `flex-shrink: 0`.
- Translated text grows. Size text boxes with `min-height` and `max-width`, never a fixed height.
- Throttled network: test the loading state on a slow connection, and keep layout stable while images load (reserve their space).

Done when: screenshots at 320, 390, 768, 1280 and 1920 exist, nothing is clipped or sideways-scrolling, and every target measures at least 44 px on phone (24 px as the absolute floor).

Before: `.dialog { width: 480px; }` and a 36 px icon button.
After: `.dialog { width: 480px; max-width: calc(100% - 32px); }` and a 44 px hit area around the icon.

## 11. Worst-case data

Feed the screen the worst realistic data through the same boundary as the demo data (fixture, mock, props, API stub). Do not edit the markup. Every value must be plausible or at the schema's real limit.

A useful fixture mixes these across rows:

| Field | Worst-case values |
|-------|-------------------|
| Name | A very long compound name (60+ characters), a one-letter name, a name that starts with an emoji, a right-to-left name, a name with a suffix such as "III" |
| Email or URL | 60+ characters with no break point |
| Optional fields | Missing, empty string, only spaces |
| Counts | 0, 1, 2, 1,284, 1,000,000 (check "1 members" and "0 member") |
| Money | 0, 0.01, 1,234,567.89, negative, a currency with no decimals |
| Dates | Today, yesterday, in the far past, in the future, invalid, another time zone |
| Lists | Empty, one item, 1,000 items (virtualise or paginate) |
| Media | Missing image, broken URL, very tall and very wide images |
| Text | Mixed scripts, tall diacritics, 200 percent zoom, a long translated label |

Look for: squashed avatars, text pushing a menu off screen, wrapped badges, orphaned dashes where a field is missing, jittering numbers, truncated text with no way to read it, wrong initials, raw `undefined`.

Truncate, wrap or clamp per field: wrap what identifies (names in a detail view), truncate at the end for secondary text and give a way to read it all, truncate in the middle for file names and paths, clamp card previews, never truncate numbers.

Keep the fixture afterwards as a regression test. Any dev-only toggle never ships.

A starting fixture (feed it through the same boundary as the demo data):

```ts
export const worstCase = [
  { id: 1, name: 'Maria Fernanda de Albuquerque Montenegro Vasconcelos Neto', email: 'maria.fernanda.albuquerque.montenegro.vasconcelos@subdominio-muito-longo.example.com', count: 1284, amount: 1234567.89, due: '2020-01-01' },
  { id: 2, name: 'Ana', email: '', count: 1, amount: 0.01, due: '2099-12-31' },
  { id: 3, name: '', email: '   ', count: 0, amount: -50, due: 'not a date' },
  { id: 4, name: '😀 Zoë Ångström III', email: 'z@example.com', count: 1000000, amount: 0, due: null },
];
```

Done when: every row of the table that applies was tried at the real container width, at 320 px and at 200 percent zoom, and each break has a cause and a fix.

Before: the long email pushes the row menu off screen at 400 px.
After: `min-width: 0` on the text column, `overflow-wrap: anywhere` on the email, `flex-shrink: 0` on the menu button.

## 12. Final critique by a fresh agent

Why a fresh agent: you have seen the work for hours and cannot see it any more. A reviewer with no history sees what a new person sees.

Give it only:
- screenshots at 390, 768 and 1280 (and dark if it exists), at rest and in the worst-case fixture;
- the diff or the file list;
- `references/rubric.md` (the rubric and blocker list);
- the project's rules file.

Do not give it your reasoning or your summary. Ask for:
1. a blind 0 to 3 score per area;
2. at most 10 findings, ranked by user impact, each with a file and line, a pixel or a value, and a fix that deletes or reuses before it adds;
3. a list of what it could not check.

Round 1: fix blockers and cheap high-impact findings, re-run the checker, re-measure what you touched. Round 2: a new reviewer, same inputs, fix blockers only. Stop after round 2. Record what remains as open items. Reviewer model: follow the project or user rule; if none, use a mid-tier model, never the author's own session.

Done when: the last round has no blocker, the total is at the ship threshold, and the report lists the open items.

Before: "looks good to me" from the author.
After: a table of 7 findings from a reviewer, 4 fixed in round 1, 1 blocker found and fixed in round 2, 2 open items written down.
