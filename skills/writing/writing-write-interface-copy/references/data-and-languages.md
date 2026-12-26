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
