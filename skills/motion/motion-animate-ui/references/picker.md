# Colour and emoji picker with splash

Source: Family clips of the colour and icon picker and a web recreation by Abhijeet Singh (reported on the archive), an emoji squash and stretch clip by Lochie Axon. Numbers are our proposals.

## Use when
- A person personalises one thing (a wallet, a list, a tag) and sees the result at once on a preview.
- The set is small (up to about 12 colours, up to about 30 emoji or icons).

## Skip when
- Large pickers (full colour wheel, emoji search with hundreds). Use the platform picker.
- Settings where preview is not visible. The splash has nothing to fill.

## Trigger
Tap or click on a swatch, emoji or icon.

## Layout
- A preview (card or avatar) above a grid of swatches. Swatches are circles, 40 px visible, 48 px touch (8 px grid).
- Selected: a ring (2 px, theme token) that moves to the new swatch.
- The preview background is a layered pair: the old colour as base, the new colour as a circle growing on top. When the circle covers the preview, the base becomes the new colour and the circle resets.

## Motion (proposals)
| Part | Motion |
|---|---|
| Splash | circle grows from the tap point (convert tap position to preview space) to cover the preview. 300 ms, ease-out `cubic-bezier(0.16, 1, 0.3, 1)`. Use `clip-path: circle()` or scale of a circle |
| Ring | moves to the new swatch with a spring 400/28, or `layoutId` |
| Emoji press | squash: `scaleY 0.85`, `scaleX 1.1` over about 120 ms while pressed |
| Emoji release | spring back to 1 with stiffness 400, damping 14 (visible bounce) |
| Icon swap | old fades and scales to 0.9, new scales from 0.9, 150 ms |

Contrast: the icon or text on the preview must stay readable during the splash. Compute the foreground from the new colour and switch it at the half of the splash.

## Sound and haptic
None by default. Native: a selection tick (light) when the ring moves. No sound.

## Reduced motion
The preview colour changes with a 120 ms crossfade. No splash, no squash. The ring jumps.

## Accessibility
- A group of radio buttons (`role="radiogroup"`, each swatch `role="radio"` with `aria-checked`). Roving tabindex: one tab stop, arrows move and select, Space and Enter select (the code selects on click).
- Every swatch has a text name (the colour name, "Ocean"), not only colour. Colour alone is not a name.
- Selected state is visible without colour: ring and a check.
- Do not rely on colour perception: show the name of the selected colour near the preview.
- Touch target 44 px or more.

## Performance
`clip-path` and scale animations on one small element are cheap. Animate the circle on its own layer (`will-change: clip-path` only while running). Do not run it on a full screen background on low end phones: scope it to the preview.

## Code (React, Motion)
Variable names and Tailwind classes are placeholders: map them to the project's tokens.
```tsx
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

const RELEASE = { type: "spring", stiffness: 400, damping: 14 } as const;
const SPLASH_S = 0.6;

type Swatch = { name: string; value: string };
type Splash = { value: string; x: number; y: number; id: number };

export function ColourPreview({ swatches }: { swatches: Swatch[] }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const origin = useRef<{ x: number; y: number } | null>(null); // pointer origin, set on pointerdown
  const [selected, setSelected] = useState(0);
  const [base, setBase] = useState(swatches[0].value);
  const [next, setNext] = useState<Splash | null>(null);

  // Select on click, so Space and Enter work. Pointer down only remembers where the finger landed.
  function pick(i: number) {
    const value = swatches[i].value;
    setSelected(i);
    if (reduce) return setBase(value);
    const r = box.current!.getBoundingClientRect();
    let { x, y } = origin.current ?? { x: NaN, y: NaN };
    if (Number.isNaN(x)) { // keyboard: use the swatch centre
      const s = btns.current[i]!.getBoundingClientRect();
      x = s.left + s.width / 2; y = s.top + s.height / 2;
    }
    origin.current = null;
    x = Math.min(Math.max(x - r.left, 0), r.width);
    y = Math.min(Math.max(y - r.top, 0), r.height);
    // A second tap replaces the running splash: the colour it was growing becomes the base at once.
    setBase((b) => (next ? next.value : b));
    setNext({ value, x, y, id: performance.now() });
  }

  // Roving tabindex: one tab stop, arrows move and select.
  function onKey(e: React.KeyboardEvent, i: number) {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const j = (i + step + swatches.length) % swatches.length;
    btns.current[j]?.focus();
    pick(j);
  }

  return (
    <>
      <div ref={box} className="relative h-48 overflow-hidden rounded-3xl" style={{ background: base }}>
        {next && (
          <motion.div
            key={next.id}
            className="absolute inset-0"
            style={{ background: next.value }}
            initial={{ clipPath: `circle(0px at ${next.x}px ${next.y}px)` }}
            animate={{ clipPath: `circle(150% at ${next.x}px ${next.y}px)` }}
            transition={{ duration: SPLASH_S, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={() => { setBase(next.value); setNext((n) => (n?.id === next.id ? null : n)); }}
          />
        )}
      </div>
      <p className="mt-2" aria-live="polite">{swatches[selected].name}</p>
      <div role="radiogroup" aria-label="Colour" className="mt-4 flex gap-2">
        {swatches.map((s, i) => (
          <motion.button
            key={s.value}
            ref={(n) => { btns.current[i] = n; }}
            type="button"
            role="radio"
            aria-checked={selected === i}
            aria-label={s.name}
            tabIndex={selected === i ? 0 : -1}
            whileTap={reduce ? undefined : { scaleY: 0.85, scaleX: 1.1 }}
            transition={RELEASE}
            className="size-12 rounded-full"
            style={{ background: s.value }}
            onPointerDown={(e) => { origin.current = { x: e.clientX, y: e.clientY }; }}
            onClick={() => pick(i)}
            onKeyDown={(e) => onKey(e, i)}
          />
        ))}
      </div>
    </>
  );
}
```
Notes on the code:
- A `click` from the keyboard has no pointer coordinates, so the origin falls back to the swatch centre projected into preview space. The `onClick` of a pointer tap uses the pointerdown point.
- `base` is read through the updater (`setBase((b) => ...)`) so it always resolves to the latest value when a second swatch is tapped during a splash. The new splash then starts over the old base.
- The selected state shows a ring and a check in real code (not drawn here). Colours come from theme tokens, not literals.

## SwiftUI and React Native
- SwiftUI: a `Circle` with `scaleEffect` inside a `mask`, `.animation(.easeOut(duration: 0.3), value:)`. Squash with `.scaleEffect(x:y:)` and `.spring(response: 0.3, dampingFraction: 0.45)`. `.sensoryFeedback(.selection, trigger:)`.
- React Native: Skia or an animated `View` with `borderRadius` and scale for the circle, Reanimated `withSpring` for the squash, `expo-haptics` selection.

## Test
1. Tap each swatch at 0.25x: the circle starts at the tap point, covers the preview, no flash at the end.
2. Tap a second swatch during a splash: the new circle replaces the first, the base becomes the first colour at once, no stuck layer.
3. Keyboard: arrows and Space work. Reader says the colour name and state.
4. Reduced motion: crossfade only.
5. Contrast of the preview content is at least 4.5:1 at the end and not below 3:1 during.
