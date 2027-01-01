# Using the Motion library (React)

Read the current documentation at motion.dev before you use a function you are not sure of. These are the points that cause most faults.

**First read the installed version** in the lockfile, because what runs outside the busy thread changed (changelog read 2027-01-01):

| Version | `x`, `y`, `scaleX` and the like | For motion while the page is busy |
|---|---|---|
| Before 14.2 | Run in script, so they stutter when the thread is busy | Animate the whole string, `transform: "translateX(40px)"`, or use CSS |
| 14.2 and later | Hardware accelerated | Write `x` and `y`. 14.3.1 and 14.8 fixed elements that vanished or stayed at their start, so take the newest 14 |
| 14.7.1 and later | Return to script when a layout animation interrupts them | Do not mix `layout` with them on one element if it must stay smooth |
| 15 | The library decides by itself when to accelerate | Measure before you work around it |

- Bad: rewriting every `x` as a `transform` string in a project on 14.9. It was the cure for a fault that version does not have.

| You see | Cause | Do |
|---|---|---|
| Everything animates when the page loads | `initial` runs on first render | `initial={false}` on `AnimatePresence` or the element |
| Nothing happens on exit | No `AnimatePresence`, or no stable `key` on its direct child | Add both |
| Old and new view push each other | Default mode keeps both in the layout | `mode="popLayout"` to overlap; `mode="wait"` only when they cannot share the space |
| `popLayout` does nothing | The custom child does not pass its `ref` on | Pass the ref to the DOM element |
| A shared element flies in from nowhere | The same `layoutId` is on the page twice, or also has `initial` and `exit` | One pair for each id, and no other entrance on it |
| Text stretches during a size change | Only the parent has `layout` | `layout="position"` on the text |
| Corners change shape while it scales | Radius comes from a class | Give `borderRadius` in `style` |
| A frame is lost with each drag move | Position is in React state | `useMotionValue` and `useTransform` |

**Height to fit content:** measure an inner wrapper that has no motion of its own, and animate the outer box to that number. If you measure the box you animate, it chases itself.

**Icon swaps:** both icons in one grid cell, cross-fade with a scale from 0.9. The button must not change width.

**Theme change:** turn transitions off for one frame. Otherwise every surface fades at its own pace.

**Size:** for a page that uses little of it, load the features on demand (`LazyMotion` with `m` components). For a hover or one fade, use CSS and no library.

**`will-change`:** only on an element where you saw a jump, and only while it moves. On every card it costs memory and can blur text.
