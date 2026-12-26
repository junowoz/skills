# An invoice row, before and after

## Before

```css
.row        { font-size: 15px; line-height: 18px; color: #9ca3af; }
.row .total { font-size: 17px; color: #2563eb; }
.row .late  { color: #f87171; }
```

- `#9ca3af` on white is 2.53:1. It needs 4.5.
- The total is blue, and so are the links. People click it.
- "Late" is only a red word, at 2.76:1.
- Totals do not align, because digits have different widths.

## After

```css
.row        { font: var(--type-control); color: var(--text-muted); }
.row .total { color: var(--text); font-variant-numeric: tabular-nums; text-align: end; }
.row .late  { color: var(--danger); }   /* with the word "Late" and an icon */
```

| Pair | Before | After |
|---|---|---|
| Muted text on white | 2.53 | 4.83 (`#6b7280`) |
| Late on white | 2.76 | 6.47 (`#b91c1c`) |

**Report**: "Three sizes became one role and three raw colors became roles. Both failing pairs pass, measured with the script. The total is no longer blue, because blue means that it can be clicked. The dark theme has the same roles but was not measured, because the project has no dark values yet."
