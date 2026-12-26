# Dates, numbers, names and languages

## Let the platform format

`Intl` knows the rules of each language. Written by hand, one of them will be wrong.

```js
new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone }).format(date);
new Intl.ListFormat(locale, { type: "conjunction" }).format(names);
new Intl.PluralRules(locale).select(count);   // "one", "few", "many", "other"
```

The currency comes from the data and never from the language. A person who reads Portuguese may have an invoice in dollars.

## Dates

| Situation | Write |
|---|---|
| Just happened | "2 min ago", with the full date on hover or focus |
| This week | "Tue, 14:30" |
| Older | "12 Mar 2026" |
| Deadline | The day and the time: "Fri 13 Mar, 18:00". Add "in 2 days" if it helps |
| Between people in different places | The time with its zone |

`03/04` is March or April, depending on the reader. Write the month as a word. "Today" is the reader's day, not the server's.

## Numbers

- Round in a summary (1.2K) and give the exact value one step away. Never round a price to pay.
- Say what a percentage is of. From 10% to 12% is "2 points up", not "2% up".
- Zero, unknown and not allowed are different: "0", "–" with a reason, "Hidden".
- Minus has its own sign (−) and a word or icon besides red.
- A unit always follows a value and stays on its line.

## People and places

One field for the full name when you can. Many people have one name or four. Do not guess gender or a title. Accept every letter. An address differs in each country, so ask for the country first. Phones are stored with the country code.

## Plurals and variables

```
{count, plural, =0 {No files} one {# file} other {# files}}
```

Names in a sentence can be long, empty or in another direction. Try "Maximiliano Fernández de la Vega", an empty one and an Arabic one.

## Give translators context

The key says where and what (`invoice.delete.confirm.title`). Add a note when a word has two meanings: is "Order" a verb or a thing? Do not reuse one string in two places because the English is equal.

## Room

Short English labels can double in length. Let the button grow and the text wrap. Never put text in an image.

## One place decides the format

Make one module with the formatters, and pass it the language and the time zone of the person. Do not format inside components.

*Why:* the server is in UTC with English and the browser is not. The page shows one date, then another a moment later.

| Value | Rule |
|---|---|
| Money | Stored in the smallest unit with its currency. Not every currency has two decimals |
| Short number | At most three digits that matter: 1.2K, 12.4K, 124K |
| Percent | The function takes 0.12, not 12. Tiny is "<0.1%". 99.7% of a job is not shown as 100%. No "-0%" |
| File size | Base 1000, as most systems show it, and one decimal at most |
| Duration | The two largest units: "2 h 5 min", not "2 h 5 min 12 s" |
| Range | `formatRange`, which removes what repeats: "12–14 Mar 2026" |
| Many names | Two and the rest: "Ana, Rui and 3 others". If the rest is one, write the name |
| Long file name, id | Cut in the middle, because the end tells them apart |
| Exact value | In the detail and in the export. A tile rounds, a file never does |

Put the machine value in the page as well (`<time datetime>`, `<data value>`). Sort by the raw value, never by the text shown. Names sort with `Intl.Collator`, with `numeric: true` for "Item 2" before "Item 10".

## A day is not a moment

A birthday, a due date and a holiday are days: store `2026-03-14`. A payment and a message are moments: store UTC.

- Bad: `new Date("2026-03-14")`. It is midnight in UTC, so in São Paulo it shows the 13th.
- Bad: `new Date().toISOString().slice(0, 10)` for today. In the evening it is already tomorrow.

One month after 31 January is the last day of February. "Tomorrow, same time" is not always 24 hours later, because clocks change. Let a date library or `Temporal` do both.

Text such as "2 min ago" has to renew itself, and may stop while the tab is hidden. For something shared between places, show the zone, and "+1 day" when it falls on another date.
