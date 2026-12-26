# Findings, written badly and well

A finding is good when someone else can see the same defect in one minute.

| Bad | Good | Why |
|---|---|---|
| "Header looks broken on mobile" | "Header, 320 px, touch: the menu button starts at x = 312, so 24 of its 32 px are off the screen. `03-header-menu-before.png`" | Names the width, the element and the number |
| "Slow on 3G" | "Home, Fast 3G, CPU slowed 4 times: blank until 3.1 s, then the title jumps 48 px when the font arrives. CLS 0.19" | Says what the person sees, and when |
| "Handle long names" | "Client list, name of 56 characters, 390 px: the row grows to 471 px and the page scrolls sideways" | Has the value that breaks it |

## The fix that belongs to the third one

```css
/* before: the name refuses to shrink, so it pushes the menu out */
.row  { display: flex; gap: 16px; }

/* after */
.row  { display: flex; gap: 16px; }
.name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.menu { flex: none; }
```

*Why it works:* a flex item is by default never narrower than its content. `min-width: 0` lets the name give up space first, and `flex: none` keeps the menu whole.

**Bad fix:** `overflow-x: hidden` on the page. The scroll goes away, and the menu button goes with it.

Pair: `07-long-client-name-before.png`, `07-long-client-name-after.png`, same URL, 390 px, same data.
