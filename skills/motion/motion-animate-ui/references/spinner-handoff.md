# Spinner handoff and icon swaps

Source: Family clips where a submit spinner moves into the navigation bar activity icon, and where a sped up transaction's spinner moves back to the pending tray; a close icon turning into a back arrow; icon changes per tab (as listed on familyui.com). Numbers are our proposals.

## Use when
- An action keeps running after the screen closes (send, upload, sync) and the person needs to know where to find it.
- One icon changes meaning in the same place (close to back, plus to check).

## Skip when
- The action finishes in under about 300 ms. Show only the result.
- There is no other place to show progress. Then keep the spinner where it is.
- Many parallel jobs: a single travelling spinner cannot name which one. Use a list.

## Trigger
Submit starts the job. The surface that started it closes or navigates away. The spinner moves to the persistent place where progress and result live (activity icon, pending row).

## Layout
- The spinner is one element with a stable id (`layoutId`) so it can fly between two mount points.
- The destination keeps showing progress and ends in a result (check or error), then settles back to its resting icon after a delay.
- Tapping the destination opens the detail (the pending tray).
- Close to back: two strokes. Close is two crossed strokes (an X). Back is a chevron made from the same strokes: rotate and translate the strokes, do not swap glyphs.

## Motion (proposals)
| Part | Motion |
|---|---|
| Spinner flight | shared element move, spring 300/30, about 300 ms to the eye. The spin continues during the flight. `layoutId` unmounts one element and mounts another, so a plain CSS spin would restart at 0 degrees: give both spinners the same phase from a shared clock (see code) |
| Result | spinner scales to 0.8 and fades in 150 ms, check or error scales in from 0.8 with spring 400/28 |
| Rest | after about 2 s (proposal) the result fades back to the resting icon, unless it is an error that needs action |
| Close to back | strokes rotate (45 degrees to chevron angles) with spring 400/28, 250 ms |

## Sound and haptic
None. Native: light success haptic, error haptic on failure. Visual twin: the result icon.

## Reduced motion
No flight. The spinner appears in the new place with a 120 ms fade. The spin itself is a progress indicator, not decoration: it may stay, or switch to a static progress label ("Sending") if the person asked for no motion at all.

## Accessibility
- A live region says "Sending" at the start and "Sent" or "Failed" at the end. Do not announce every state.
- The destination is a button with a name ("Activity, 1 pending").
- The error state is reachable and persistent until read. Never fade an error away.
- Timeouts: if the job takes longer than expected, say so in text.

## Performance
CSS rotation on a transform runs on the compositor. Keep the spinner a single SVG circle with `stroke-dasharray` and a rotating wrapper. Flight uses layout animation on one element.

## Code (React, Motion)
```tsx
import { LayoutGroup, motion } from "motion/react";
import { useState } from "react";

const SPRING = { type: "spring", stiffness: 300, damping: 30 } as const;

const PERIOD_MS = 1000; // one turn. Must equal the CSS animation duration below.

export function Spinner({ id = "job" }: { id?: string }) {
  // A negative delay puts a freshly mounted spinner at the phase of a shared clock,
  // so the one that mounts in the new place carries on from the angle the old one had.
  const [phase] = useState(() => -(performance.now() % PERIOD_MS));
  return (
    <motion.svg layoutId={`spinner-${id}`} transition={SPRING} width={24} height={24} viewBox="0 0 24 24" role="img" aria-label="Sending">
      <circle
        cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="42 100" strokeLinecap="round"
        className="origin-center animate-spin"
        style={{ animationDuration: `${PERIOD_MS}ms`, animationDelay: `${phase}ms`, transformBox: "fill-box" }}
      />
    </motion.svg>
  );
}
// Mount <Spinner> inside the tray while pending. When the tray closes, mount it in the nav bar button.
// Wrap both places in the same <LayoutGroup>. Only one is mounted at a time.
```
Close to back with two strokes that move their end points (X to chevron):
```tsx
export function CloseBack({ back }: { back: boolean }) {
  const t = { type: "spring", stiffness: 400, damping: 28 } as const;
  const a = back ? { x1: 14, y1: 6, x2: 8, y2: 12 } : { x1: 6, y1: 6, x2: 18, y2: 18 };
  const b = back ? { x1: 8, y1: 12, x2: 14, y2: 18 } : { x1: 18, y1: 6, x2: 6, y2: 18 };
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
      <motion.line animate={a} transition={t} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <motion.line animate={b} transition={t} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
```
Keep the button's text name ("Close", "Back") in sync with the state. If your Motion version does not animate `x1` to `y2` on SVG lines, animate a `d` path or use rotate and translate on the strokes.

## SwiftUI and React Native
- SwiftUI: `matchedGeometryEffect` for the flight, `.symbolEffect(.rotate)` or a `rotationEffect` loop for the spin, SF Symbols `contentTransition(.symbolEffect(.replace))` for icon swaps, `.sensoryFeedback(.success, trigger:)`.
- React Native: Reanimated `withRepeat(withTiming(360))` for the spin. A flight between screens needs one overlay component above the navigator.

## Test
1. Submit, close the tray, watch the spinner arrive in the nav bar at 0.25x with the spin unbroken (no jump back to 0 degrees at the handoff).
2. Force a failure: error icon stays until read.
3. Close to back: strokes rotate, no flash of a new glyph.
4. Reduced motion: fade only. Reader hears Sending then Sent once each.
