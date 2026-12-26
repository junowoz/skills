# Tray that resizes in place

Source: Family clips on trays and education trays (by the Family team, as reported on familyui.com), recreations with Vaul, SwiftUI and React Native bottom sheets. Mechanics are from captions. Numbers are our proposals.

## Use when
- A short flow of two to five decisions (approve, choose, confirm) that should keep the person in context.
- Each step is small: one question, one choice.

## Skip when
- Long forms, or anything that needs the full screen. Use a page.
- One-step confirmations with no change in content. A plain dialog is enough.
- Desktop layouts with wide screens where a popover or side panel fits better. A tray is a phone shape. On desktop it can stay a centred card of the same width.

## Trigger
A button or icon tap, a push notification, or a state of a flow (an approval is needed).

## Layout
- A floating sheet inset from the screen edges (16 px, 8 px grid) with a large radius (24 px). Not edge to edge.
- Title row: icon on the left. It is Close on step one and Back on later steps. Same node, the glyph morphs (see `spinner-handoff.md`).
- Body: one decision per step. Heights differ per step on purpose.
- Primary action at the bottom of the body, full width.
- Behind the tray: a scrim that dims, and the page may scale down a little (to 0.96, proposal).
- A dark flow gets a dark tray through theme tokens, not a one-off colour.
- A flow can end by opening a full screen. The tray then expands to the full screen, not a new route flash.

## Motion (proposals)
| Part | Motion |
|---|---|
| Open | slide up from the bottom, spring 300/30 |
| Height change between steps | animate height to the measured content height, spring 300/30 (settles in about 300 ms to the eye) |
| Body swap | old body fades out in 150 ms, new body fades in 150 ms starting when height starts. 8 px horizontal travel in the direction of the step (forward moves left, back moves right) |
| Close | reverse of open, 65 percent of the time |

The height starts first and the content follows a beat later. If content shows before the box is tall enough, it clips.

## Gestures and thresholds (proposals)
- Drag down on the tray or its handle to dismiss. Past the top it resists (rubber band: move one third of the finger distance).
- Dismiss when dragged more than 25 percent of the tray height, or when the release speed is above 500 px per second downwards. Otherwise spring back.
- Tap on the scrim closes, unless the step is destructive or has unsaved input. Then ask first.
- Do not dismiss while a request is running. Show the pending state and keep the close icon disabled.
- Scroll inside the body must win over drag to dismiss until the body is at its top.

## Sound and haptic
None by default. An optional light haptic on open and on a successful final step (native only). Visual twin: the tray itself.

## Reduced motion
Fade in and out. No height tween: swap the height at once while the body crossfades (120 ms). No page scale.

## Accessibility
- `role="dialog"`, `aria-modal="true"`, a name from the title. Move focus into the tray on open, return it to the trigger on close.
- Trap focus. Escape closes (same rule as the scrim).
- The Back button has a text name ("Back"). Announce the step ("Step 2 of 3") with a polite live region.
- Touch targets 44 px or more. Respect the safe area at the bottom.
- The page behind is inert (`inert` attribute), not only dimmed.

## Performance
- Measure the content with a `ResizeObserver` and animate one number. Do not animate `height: auto` with CSS transitions.
- Only the active step is mounted. The old step unmounts when its fade ends.
- Avoid `backdrop-filter` blur on the scrim on low end phones. Use a plain dim.

## Code (React, Motion)
```tsx
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";

const SPRING = { type: "spring", stiffness: 300, damping: 30 } as const;

function useHeight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [h, setH] = useState(0);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setH(e.contentRect.height));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, h] as const;
}

export function Tray({ step, dir, children }: { step: number; dir: 1 | -1; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [ref, h] = useHeight<HTMLDivElement>();
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      className="fixed inset-x-4 bottom-4 overflow-hidden rounded-3xl bg-[var(--color-surface)]"
      animate={{ height: h || "auto" }}
      transition={reduce ? { duration: 0 } : SPRING}
    >
      <div ref={ref}>
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: reduce ? 0 : dir * 8 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.15, delay: 0.05 } }}
            exit={{ opacity: 0, x: reduce ? 0 : dir * -8, transition: { duration: 0.15 } }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
```
For the dismiss drag use `drag="y"`, `dragConstraints={{ top: 0, bottom: 0 }}`, `dragElastic={{ top: 0.33, bottom: 1 }}` and decide in `onDragEnd` with the offset and velocity thresholds above. A library such as Vaul gives drag, scrim and focus handling. Check its licence and keep the resize logic ours.

## SwiftUI and React Native
- SwiftUI: `.sheet` with `.presentationDetents` and a custom detent per step, `.presentationDragIndicator(.visible)`. A floating inset sheet needs a custom container: an overlay with `.transition(.move(edge: .bottom))` and `withAnimation(.snappy)` on a measured height (`onGeometryChange` or a preference key).
- React Native: `@gorhom/bottom-sheet` with dynamic sizing, or a Reanimated shared value for height driven by `onLayout`. Haptic on success only.

## Test
1. Walk the flow forward and back at 0.25x. Height leads, content follows, nothing clips or jumps.
2. Drag slowly to 24 percent: springs back. Flick fast: closes.
3. Keyboard only: open, tab through, Escape, focus returns.
4. Screen reader announces the dialog and the step.
5. Reduced motion: no tween on height, only fades.
6. 320 px wide: tray stays inset by 16 px, text wraps.
