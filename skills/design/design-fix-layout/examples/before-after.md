# Three layout defects

Measure first. Each example gives the measurement that shows the defect, because "looks off" cannot be checked after the fix.

## 1. Two heights in one row

Measured: search 40 px, filter 36 px, button 32 px, tops at 12, 14 and 16.

```css
/* bad: each component decides */
.search { padding: 10px 12px }  .filter { height: 36px }  .button { padding: 6px 12px }

/* good: the row decides */
.toolbar { --control: 40px; display: flex; align-items: center; gap: 8px; }
.toolbar > * { height: var(--control); }
```

*Why:* people read a row as one line, so a step of 4 px looks like a mistake. Fixing the row fixes the next control too. **Bad fix:** `margin-top: 2px` on the button. The tops agree and the bottoms do not.

## 2. A card that stops at two thirds

Measured: the row is 1200 px wide, the cards take 792 px, and 408 px are empty on the right.

```css
/* bad */  .cards { grid-template-columns: repeat(3, 1fr) }  /* with two cards */
/* good */ .cards { grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)) }
```

*Why:* an empty third reads as something that failed to load.

## 3. Neighbours with different bottoms

Measured: left panel ends at y = 640, right panel at y = 588.

```css
/* bad */  .split { display: grid; grid-template-columns: 2fr 1fr; align-items: start }
/* good */ .split { display: grid; grid-template-columns: 2fr 1fr; align-items: stretch }
```

*Why:* two surfaces side by side read as one block, and a shared bottom edge closes it. If the right one has far less to say, it is not a panel: put its content in the left one or let it go without a surface. Stretching a nearly empty box is also bad.
