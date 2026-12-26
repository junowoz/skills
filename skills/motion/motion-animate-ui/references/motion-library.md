# Using the Motion library (React)

Read the current documentation at motion.dev before you use a function you are not sure of. These are the points that cause most faults.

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
