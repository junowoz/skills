# Chart scrub and range switch

Source: Rauno Freiberg's graph slider page (rauno.me/craft/graph-slider, read 2026-12-21: pointer x becomes a percent, which sets `offset-distance` of a dot along a path; two stacked paths, grey and coloured, are cut with an inset `clip-path` driven by the same value; the label stays fixed while the line moves with transform). Family and 60fps clips on token charts, trend arrow and range switching (as listed on familyui.com). No licence is stated on the page we read, so we rebuild from the description and copy no code. Numbers are our proposals.

## Use when
- A person reads a value over time and wants to inspect any point (price, balance, usage).
- A chart has range tabs (1D, 1W, 1M, 1Y).

## Skip when
- A static summary where no one inspects points. Use a plain sparkline.
- Dense data with more than a few thousand points per path: downsample first.
- Charts where exact values must be read from a table. Offer the table.

## One value drives everything
The core idea: one interpolated number (0 to 1 along the series) drives the line reveal, the dot, the label, the arrow and the axis marker. Nothing has its own animation clock, so nothing can drift.

## Trigger
Pointer or touch move over the chart (scrub). Range tab change. Release returns to the latest point (spring 300/30) or stays, by product choice.

## Layout
- Two stacked paths: base (muted) and active (colour) with the same `d`. The active path is cut with `clip-path: inset(0 X% 0 0)` where X is 100 minus the percent. Past is coloured, future is muted.
- A dot rides the path. Its position comes from `path.getPointAtLength(percent * path.getTotalLength())`.
- The value label is fixed at the top. The line, dot and a vertical rule move with transform.
- The arrow (up or down) next to the change flips when the sign of the change flips: rotate 180 degrees with a spring 400/28 and swap the colour token.
- Non-linear paths: pointer x is not path length. Map pointer x to the data index first (binary search on the x of each point), then to the point. Never assume 1:1.

## Range switch (proposals)
Resample the old and new series to the same number of points (for example 64, an assumption to tune), interpolate point by point over about 300 ms with the standard curve, then swap to full resolution. Rescale the axis in the same move. If a range has less data than the range asks (a new asset), animate to the data that exists and show its true start, with no invented values.

## Sound and haptic
None. Native: a selection tick when the scrub crosses a labelled mark (day or month), never on every point.

## Reduced motion
Scrub still follows the finger (that is direct input, not decoration). Range switch swaps with a 120 ms crossfade. The arrow flips without rotation.

## Accessibility
- A chart is an image with a text summary: first, last, high, low, change ("Up 4 percent over 1 month"). Provide a data table or CSV behind a button.
- Scrub by keyboard: the chart is focusable (`role="slider"` on the scrub handle) with Left and Right arrows (one point), Page Up and Down (a tenth), Home and End. Expose `aria-valuetext` with the date and value.
- Range tabs follow the tabs pattern (`role="tablist"`).
- Do not use colour alone for up and down: arrow shape and sign too.

## Performance
- Compute path length once. Cache the point lookup (a sorted array of cumulative lengths) so scrub is a lookup, not DOM measuring per move.
- Update through a motion value or a ref and `requestAnimationFrame`, not React state per pointer move.
- `touch-action: pan-y` on the chart so horizontal scrub does not fight page scroll.
- Keep path point count modest (hundreds, not tens of thousands).

## Code (React, Motion)
```tsx
import { motion, useMotionValue, useTransform } from "motion/react";
import { useLayoutEffect, useRef } from "react";

export function Scrub({ d, onValue }: { d: string; onValue?: (p: number) => void }) {
  const pathRef = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const p = useMotionValue(1); // 0..1, one value drives everything
  const clip = useTransform(p, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);

  useLayoutEffect(() => {
    return p.on("change", (v) => {
      const path = pathRef.current!;
      const pt = path.getPointAtLength(v * path.getTotalLength());
      dot.current!.setAttribute("cx", String(pt.x));
      dot.current!.setAttribute("cy", String(pt.y));
      onValue?.(v);
    });
  }, [p, onValue]);

  function move(e: React.PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    p.set(Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1));
  }

  return (
    <svg viewBox="0 0 320 120" className="w-full touch-pan-y" onPointerMove={move} onPointerLeave={() => p.set(1)}>
      <path ref={pathRef} d={d} fill="none" stroke="var(--color-muted)" strokeWidth={2} />
      <motion.path d={d} fill="none" stroke="var(--color-accent)" strokeWidth={2} style={{ clipPath: clip }} />
      <circle ref={dot} r={4} fill="var(--color-accent)" />
    </svg>
  );
}
```
This version maps x straight to path length, which is only right for paths that move steadily left to right. For real data, map x to the data index, as described above. In production animate the return to the end point with `animate(p, 1, spring)` instead of the jump shown.

## SwiftUI and React Native
- SwiftUI: Swift Charts with `chartOverlay` and a `DragGesture`, `chartXSelection`, and `.sensoryFeedback(.selection, trigger:)` at marks.
- React Native: `react-native-svg` with Reanimated shared values and a `Pan` gesture. Compute the point lookup on the JS side once, then read it on the UI thread.

## Test
1. Scrub slowly at 0.25x: line colour, dot, label and arrow stay in step, no frame where one leads.
2. Scrub a non-linear path: the dot stays on the finger's x.
3. Switch range 10 times fast: no stuck half morph.
4. Keyboard scrub and reader value text work.
5. A series with little data shows its real start, not a stretched line.
