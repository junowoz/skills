# Slide to claim

Source: Family Portraits clips where a finger slides across a track to claim a first collectible with no fee barrier (as listed on familyui.com). Mechanics from captions. Numbers are our proposals.

## Use when
- One deliberate, positive, low risk action where a plain tap is too easy to do by accident or too flat for the moment (claim, start, unlock).
- The result is a small celebration, once.

## Skip when
- Money moves out or data is deleted. Use a clear confirm step with the amount in text. A slide is not a safety check: people slide by habit.
- Repeated actions. A slide on every use is slow.
- Screens used with one hand or with assistive input where dragging is hard, unless a button twin exists (it must).

## Trigger
Pointer or touch down on the thumb, drag along the track, release.

## Layout
- Track: full width of its container, 56 px high (8 px grid), pill shape. Thumb: 48 px circle with an arrow icon. Label centred in the track ("Slide to claim").
- The label fades as the thumb moves (opacity = 1 minus progress).
- A filled area behind the thumb grows with it (same value).
- A visible button twin below or inside the menu ("Claim") for keyboard and assistive use.

## Gesture and thresholds (proposals)
- The thumb follows the finger 1:1 along x, clamped between 0 and track length.
- Complete when progress is 80 percent or more at release, or when release speed is above 600 px per second towards the end and progress is above 40 percent.
- Below that: spring back to 0 (spring 300/30). No partial states.
- Ignore drags that start outside the thumb. Lock vertical scroll while dragging (`touch-action: pan-y` on the page, `none` on the track).

## Motion (proposals)
| Part | Motion |
|---|---|
| Follow | direct, no easing |
| Complete | thumb springs to the end (400/28), track fills, thumb turns into a check, 250 ms |
| Spring back | spring 300/30 |
| Celebration | once: a short burst of particles from the thumb, 800 ms at most, then the screen moves on |

## Sound and haptic
- Haptic (native): one light tick at about 50 percent, one success on complete, an error pulse if the claim fails.
- Sound: off by default. If on, one soft chime on complete only.
- Visual twin for both: the fill, the check and the burst.

## Reduced motion
No burst, no spring overshoot. The thumb still follows the finger (it is direct input). On complete: track fills and a check shows with a 120 ms fade.

## Accessibility
- The track is not the only control. The "Claim" button does the same action.
- If the track is exposed to readers, it is a `role="slider"` with `aria-valuenow`, arrow keys moving by 10 percent and Enter at the end completing. The button twin is usually cleaner: mark the track `aria-hidden` and keep the button.
- The result is announced in a live region ("Claimed").
- Do not use colour alone to show progress.

## Performance
Use a motion value for x and derive fill and label opacity from it with transforms. No React state per pointer move.

## Code (React, Motion)
Variable names are placeholders: map them to the project tokens. `onClaim` is async. The thumb stays at the end while the request is pending, and returns only if it fails.
```tsx
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useRef, useState } from "react";

const THUMB = 48;
const PAD = 4;
const DONE_AT = 0.8;
const FLICK_PX_S = 600;
const END = { type: "spring", stiffness: 400, damping: 28 } as const;
const BACK = { type: "spring", stiffness: 300, damping: 30 } as const;

export function SlideToClaim({ onClaim, onError }: { onClaim: () => Promise<void>; onError?: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [state, setState] = useState<"idle" | "pending" | "failed">("idle");
  const max = () => Math.max((track.current?.offsetWidth ?? 0) - THUMB - PAD * 2, 1);
  const labelOpacity = useTransform(x, (v) => 1 - Math.min(v / max(), 1));
  const fill = useTransform(x, (v) => v + THUMB + PAD);

  async function end(_: unknown, info: { velocity: { x: number } }) {
    if (state === "pending") return;
    const p = x.get() / max();
    const done = p >= DONE_AT || (info.velocity.x > FLICK_PX_S && p > 0.4);
    if (!done) return void animate(x, 0, BACK);
    setState("pending");
    animate(x, max(), END); // hold at the end while the request runs
    try {
      await onClaim();
    } catch {
      setState("failed"); // thumb returns, error text shows, error haptic fires in onError
      onError?.();
      animate(x, 0, BACK);
    }
  }

  return (
    <div>
      <div ref={track} className="relative h-14 touch-none overflow-hidden rounded-full bg-[var(--color-surface)] p-1" aria-hidden>
        <motion.div className="absolute inset-y-1 left-1 rounded-full bg-[var(--color-accent)]" style={{ width: fill }} />
        <motion.span className="absolute inset-0 grid place-items-center" style={{ opacity: labelOpacity }}>Slide to claim</motion.span>
        <motion.div
          drag={state === "pending" ? false : "x"} dragMomentum={false} dragElastic={0}
          dragConstraints={{ left: 0, right: max() }} // the track minus thumb and padding, not the padded track element
          style={{ x }} onDragEnd={end}
          className="relative size-12 rounded-full bg-[var(--color-text)]"
        />
      </div>
      <p role="status" className="mt-2 text-sm">{state === "pending" ? "Claiming" : state === "failed" ? "Could not claim. Try again." : ""}</p>
    </div>
  );
}
// Render a normal <button onClick={onClaim}>Claim</button> next to it for keyboard and readers.
```
`dragConstraints` is a plain `{ left, right }` object, so the thumb cannot pass the end by the padding. `max()` is read at drag time: it is right after layout, and you should recompute it on resize.

## SwiftUI and React Native
- SwiftUI: `DragGesture(minimumDistance: 0)` with `@GestureState`, `.sensoryFeedback(.success, trigger:)`, and an `.accessibilityAction(named: "Claim")` for VoiceOver users.
- React Native: Gesture Handler `Pan`, Reanimated shared value for x, `expo-haptics`. Provide `accessibilityActions` with a "claim" action.

## Test
1. Release at 70 percent: springs back. At 80 percent: completes. Fast short flick over 40 percent: completes.
2. Drag outside the track and release: no action.
3. Keyboard: Claim button works. Reader announces the result.
4. Reduced motion: no burst. Sound off by default.
5. Slow network: after completion the claim is pending in text, and the thumb does not reset until the request fails.
