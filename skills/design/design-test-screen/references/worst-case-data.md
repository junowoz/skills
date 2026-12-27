# Worst-case data

Put this fixture behind the same door as the demo data (mock, props, API stub), then look at every screen that shows it. Values are ugly on purpose, but each one is something real people produce. Do not use nonsense such as 500 letters without a space in a field that holds a city: a break nobody can meet wastes the fix.

## The fixture

```js
export const worstCase = {
  names: [
    'Al',                                                    // very short
    'Maximiliana Wolfeschlegelsteinhausen-Featherstonehaugh', // long, one hard word
    'María de los Ángeles Fernández-Villaverde y Ortiz de Zárate',
    'نور الهدى عبد الرحمن',                                   // right to left
    '山田太郎',                                                // no spaces to break at
    "Zoë O'Brien 👩‍👩‍👧",                                      // apostrophe, joined emoji
  ],
  email: 'firstname.middlename.lastname+invoices@department.example-company-name.example',
  url: 'https://example.com/a/very/long/path/without/any/spaces/that/keeps/going?ref=1234567890',
  amounts: [0, 0.01, -1234.5, 999999999.99, null],
  counts: [0, 1, 2, 1001, 1250000],
  dates: ['2024-02-29', '1999-12-31T23:59:59Z', '2031-01-01', null],
  text: { empty: '', word: 'Ok', paragraph: 'A real comment of about four hundred characters …' },
  images: [null, 'https://example.invalid/404.jpg', '/1x3000.png', '/3000x1.png'],
  lists: [0, 1, 2, 7, 1000],
};
```

Use only the values that have a field on this screen. An email goes in an email field, not in the name of a product.

## A door when the screen has none

When the page always loads the same address, put a small stub in front, outside the product's files, and pick the state with a cookie:

```js
// stub.js: STATE comes from the cookie. Everything else goes to the real files.
const state = /state=(\w+)/.exec(req.headers.cookie || "")?.[1];
if (req.url === "/api/orders") {
  if (state === "error") return send(500, {});
  if (state === "loading") return; // never answers: scan and shot need --settle 2000
  // For actions, answer in the same way: "refundfail" gives 500, "refundslow" answers after 3 s.
  return send(200, state === "empty" ? [] : state === "worst" ? worstCase : sample);
}
```

`scan <url> --cookie state=worst` and `shot <url> --cookie state=worst` then see the same state.

## What to try and the usual fix

| Input | What breaks | Fix |
|---|---|---|
| Long name in a row | Pushes the action off the screen | `min-width: 0` on the text, one line with ellipsis and the full name reachable; wrap where the name is the content |
| Long word or URL | Sideways scroll | `overflow-wrap: anywhere` on user text |
| Long text beside a picture or icon | The round avatar becomes an oval | `flex-shrink: 0` on everything with a fixed size |
| Text that now has three lines | The avatar and the menu float in the middle | Align the row to the top as soon as its text can wrap |
| Missing optional field | A lonely dash, dot or empty line stays | Remove the separator together with the field |
| Thai, Vietnamese, Arabic | Marks above and below the letters are cut | A looser `line-height`, and no `overflow: hidden` on a tight line |
| Text that holds `<b>`, `&amp;` or `**` | Shows as code, or runs as markup | Escape once, when it is drawn. If it runs, it is a security fault: report it first |
| Large or negative amount | Column shifts, minus wraps | Right-align, tabular figures, no wrap inside a number |
| `null` amount or date | "NaN", "Invalid Date", "null" | Say what is true: "Not set". Never show 0 for unknown, because 0 is a fact |
| Count of 1 | "1 items" | One message per count; `Intl.PluralRules` when the product has more than one language |
| 0 items | A blank area | An empty state that says why and offers the first action |
| 1 item | A stretched card, or a chart with one point | A layout that works for one; the number instead of the chart |
| 1,000 items | Slow scroll, lost place | Pages or a virtual list, a count, search |
| Right-to-left name | Punctuation jumps to the wrong side | `dir="auto"` on user text; logical properties |
| Broken or missing image | Torn icon, layout jump | Fixed ratio, a quiet fallback, alt text |
| Extreme image ratio | Card of 3,000 px | `object-fit: cover` in a box with a ratio |
| Text 30% longer (German, Portuguese) | Button wraps to two lines | Let the row wrap, no fixed widths on buttons |

## States that are data too

| State | What must be on the screen |
|---|---|
| Loading | The shape of what is coming, after 150 to 300 ms |
| Error | What failed, whether work was saved, and Retry |
| Partial failure | What loaded, and which part did not |
| Offline | What still works, and what is waiting to send |
| Saving | The control shows it is busy and does not send twice |
| No permission | Why, and who can give it |
| Filter with no result | The filter, and one action that clears it |

## Try to break the flow

Double-tap submit. Go back in the middle. Reload in the middle. Paste text with spaces and line breaks. Use the keyboard only. Zoom to 200%. Set the system text to its largest size. Leave the tab for an hour and submit.

## Order of fixing

Lost or wrong data first, then an action nobody can reach, then text nobody can read, then looks. A screen that is ugly but usable waits.

## Map the fields before you break them

For each value on the screen, write where it comes from, its type, its limit and whether it can be missing. Look at the schema and the form, not at the demo data.

| Field | Source | Limit | Missing? | When too long |
|---|---|---|---|---|
| Client name | `clients.name` | none found | no | wraps to two lines, then cut |
| Invoice number | `invoices.number` | 24 | no | cut in the middle |
| Amount | `invoices.total` | 12 digits | yes, for a draft | never cut |

"None found" is a finding too: either the field gets a limit or the screen must take anything.

- Change the data, never the component, and spread the hard values over different rows. All in one row hides which one broke it.
- Initials come from whole characters (`Intl.Segmenter`), or an emoji or an accent is split in half.
- Add a switch that exists only in development: Demo, Worst, Empty, One, 1,000. Keep it, because the next change needs it too.

## Wrap, cut or shorten

Decide for each field, not once for the page.

| The text | Do | Why |
|---|---|---|
| Says which one it is: a name, a title | Wrap to two lines | Two cut names can look the same |
| Helps, and its start is enough: a role, a preview | One line, cut at the end | The full text is one step away |
| Differs at its end: files, paths, long emails | Cut in the middle | The end is what tells them apart |
| Is compared or copied: amounts, dates, codes | Never cut | Half a number is a false number |

Wherever you cut, the full value can be reached by keyboard and by touch too. A `title` alone does neither.

**List before you fix**, then fix (step 5 of `SKILL.md`). Sort by **broken** (cannot do the task, or a false value), **ugly** (works, looks wrong) and **fragile** (holds now, by luck). List also what held, so that nobody tests it again.

## Look at one component in every state

Put it on a development page with a switch in the address (`?state=error`). Feed it where its data enters, not by forcing its insides, so that you see what users would see. Hold the loading state, because it is too short to judge otherwise. Delete the page, or leave it out of the production build.
