# QR code customise, dot grids

Source: Family and 60fps clips of a QR code tuner, colour picker and swipe gestures, and a clip from the SIP studio (as listed on familyui.com). The Family Values essay (by Benji Taylor) mentions a swipe across dots that highlights them and a tap that ripples. Numbers are our proposals. No code was read.

## Use when
- A person personalises a shareable code or a dot pattern and sees the change live.
- A grid of dots or tiles should react to touch as a small delight (a profile page, a receive screen).

## Skip when
- The code must scan in poor conditions and the customisation lowers contrast or error margin. Safety of scanning beats looks.
- Large grids on weak phones.

## Scan safety rules (do not break)
- Keep strong dark on light contrast. The 4.5:1 ratio is OUR proposal, borrowed from the WCAG text rule. It is not a figure from the QR standard. Prefer dark modules on a light ground. Inverted codes do not scan on every reader. Judge by real scans, not by the ratio.
- Keep the quiet zone (the empty border) at 4 modules or more. Four modules is the width the QR standard (ISO/IEC 18004) specifies. Status: recalled from the standard, not re-read in this pass: check it against the standard or your QR library's docs.
- Keep the three finder squares and the alignment pattern intact and square enough to read.
- With a logo in the centre use the highest error correction level and cover at most a small part (we propose under 15 percent of the area; test, do not trust).
- Always run a real scan test after a style change: phone camera, two apps.

## Trigger
Tuner slider (dot size, roundness), colour picker, pointer move over the code, tap.

## Layout
- The code on a card with the controls below: one slider "Dot size", one "Roundness", colour chips (see `picker.md`).
- Changes show live on the code, with no apply button. Reset restores the default.
- Dots are drawn in one SVG (one `path` for all modules, or one `rect` per module). Size grows fast. By the module formula 17 + 4 x version (ISO/IEC 18004, not re-read in this pass), version 10 is 57 by 57 modules: 3,249 in all, about half of them dark. Prefer one `path`, and never one React node per module at large versions.

## Motion (proposals)
| Part | Motion |
|---|---|
| Slider change | direct: dot radius follows the slider value with no easing |
| Pointer wave | each dot scales by distance to the pointer: scale = 1 + 0.4 times falloff, where falloff goes from 1 at the pointer to 0 at a radius of about 3 modules. Smooth with a spring 400/28 per dot or by smoothing the pointer position once |
| Tap ripple | a wave moves outward: delay per dot = distance times 15 ms (proposal), each dot scales to 1.3 and back in 250 ms |
| Colour change | crossfade 200 ms or the splash from `picker.md` |

Only the dots near the pointer move. The rest stay still.

## Sound and haptic
None by default. Native: a very light tick when the slider crosses a preset stop. No tick per dot.

## Reduced motion
No wave, no ripple. Dots do not move on hover. Sliders still change the code live (that is direct control).

## Accessibility
- The code has a text alternative: where it goes ("QR code for your receive address") and the same data as text with a copy button. A QR code is not the only way to share.
- Sliders are real `input type="range"` with labels and values. Arrow keys work.
- Colour chips follow `picker.md`.
- The wave is decoration and `aria-hidden`.

## Performance
- One SVG, no per-dot React state. On pointer move compute scale for dots within the radius only, using a spatial index (grid by row and column makes this a loop over a small window).
- Cost note: the code below loops over ALL cells on every pointer move to stay short. That is fine for a decorative grid of a few hundred dots. At 3,249 modules it is too much per frame. Loop only over the window of rows and columns within `RADIUS` of the pointer, and reset the cells that left the window.
- Update with `requestAnimationFrame` and write transforms directly.
- Touch: pointer events with `touch-action: none` on the code only while it is the active target.
- On low end devices cut the wave radius or turn the wave off.

## Code (React, plain DOM writes)
Colour and size names are placeholders: map them to the project tokens.
```tsx
import { useEffect, useRef } from "react";

const RADIUS = 3;   // modules
const BOOST = 0.4;

export function DotWave({ cols, rows, size }: { cols: number; rows: number; size: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const cells = useRef<SVGCircleElement[]>([]);
  useEffect(() => {
    const el = svg.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const px = ((e.clientX - r.left) / r.width) * cols;
        const py = ((e.clientY - r.top) / r.height) * rows;
        cells.current.forEach((c, i) => {
          const dx = (i % cols) + 0.5 - px;
          const dy = Math.floor(i / cols) + 0.5 - py;
          const f = Math.max(0, 1 - Math.hypot(dx, dy) / RADIUS);
          c.style.transform = `scale(${1 + BOOST * f})`;
        });
      });
    };
    const leave = () => cells.current.forEach((c) => (c.style.transform = ""));
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [cols, rows]);
  return (
    <svg ref={svg} viewBox={`0 0 ${cols} ${rows}`} width={cols * size} height={rows * size} aria-hidden>
      {Array.from({ length: cols * rows }, (_, i) => (
        <circle key={i} ref={(n) => { if (n) cells.current[i] = n; }}
          cx={(i % cols) + 0.5} cy={Math.floor(i / cols) + 0.5} r={0.35}
          style={{ transformBox: "fill-box", transformOrigin: "center", transition: "transform 150ms cubic-bezier(0.16,1,0.3,1)" }}
          fill="currentColor" />
      ))}
    </svg>
  );
}
```
This is a decorative grid, not a real QR encoder. For real codes use a QR library to produce the module matrix, then draw modules with the same approach. Check the library's licence.

## SwiftUI and React Native
- SwiftUI: `Canvas` drawing circles with a `TimelineView` or a drag gesture's location; `CIFilter.qrCodeGenerator` gives the matrix.
- React Native: `react-native-svg` or Skia canvas, and Reanimated for pointer position. Large grids belong in Skia, not as many views.

## Test
1. Scan the styled code with two different phones and apps at 30 cm and at the edge of the card. Fail means the style is rejected.
2. Move the pointer slowly at 0.25x: only dots near it react, the rest do not twitch.
3. 200 dots on a low end phone hold a steady frame rate. If not, cut the radius.
4. Reduced motion: no wave. Sliders still work.
