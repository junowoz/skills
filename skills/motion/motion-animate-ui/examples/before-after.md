# Three requests, before and after

## 1. "Animate the command menu"

**Before**: `scale(0.9)` to 1 in 250 ms, rows staggered by 50 ms.

**After**: no animation. The menu is there on the frame after the keypress. The selected row changes at once.

**Report**: "Not animated: it opens from the keyboard, dozens of times a day. If it must feel softer, a 100 ms fade of the backdrop is the most I would add."

## 2. A dialog that loses clicks

```tsx
// before: keyframes, and a guard that hides the jump
<div className={open ? "animate-in" : "animate-out"} onAnimationEnd={() => setBusy(false)}>
<button disabled={busy} onClick={toggle}>
```

```css
/* after: two states, one transition, no guard */
.dialog { opacity: 0; transform: scale(0.97); pointer-events: none;
          transition: opacity 160ms var(--ease-enter), transform 160ms var(--ease-enter); }
.dialog[data-open] { opacity: 1; transform: none; pointer-events: auto; transition-duration: 240ms; }
@media (prefers-reduced-motion: reduce) { .dialog { transform: none; transition: opacity 120ms linear; } }
```

**Report**: "Closing at a third used to jump to fully open. It now turns around from where it is, and the page behind takes clicks as soon as closing starts."

## 3. "The list feels slow"

**Before**: 30 orders, `delay: i * 0.06`, 500 ms each. The last one is readable after 2.2 s.

**After**: the list appears at once with a 120 ms fade. Only a **new** order moves: it enters at the top in 200 ms while the others make room.

**Why**: on opening, people look for an order and motion delays them. When one arrives, motion answers "what changed?".
