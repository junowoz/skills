# Text and button morph, card to stepper, persistent card

Source: Family clips (shared text between screens, card to stepper, first wallet), recreations (text morph by Ibelick, which became `torph` by Lochie Axon, MIT per its page; a width 0 to auto button; a React Native "laminar" text library). Numbers are our proposals.

## A. Button and text morph

### Use when
- A primary button changes its words as a flow moves (Continue, Confirm, Sending, Sent).
- A label changes in place and the person should see it is the same thing.

### Skip when
- The words are unrelated (a full sentence replaced by another). Crossfade.
- Long paragraphs. Never split long text into per-letter nodes.
- Lists that update often. Morph is for one label.

### Trigger
A state change of one control. Never on a timer.

### Mechanics
1. Measure the new label width (hidden twin element or `ResizeObserver`). Animate the button width to it with a layout animation.
2. Letters that exist in both old and new text, in the same order, stay in place. Letters that changed fade out, and new ones fade in, with up to 4 px blur and a small vertical slide.
3. In a sentence where one word changes, only that word animates. "Learn more about" stays.
4. An icon (spinner, check) enters together with the label, not after it. Reserve its space so the button does not jump twice.
5. Status labels (Sending, Sent, Failed) keep the same DOM node. Colour and background change without a remount.
6. Numbers morph by place value. 1,204 to 1,318 changes the lower digits and leaves the thousands.

### Timing (proposals)
Width and letters: spring 300/30, about 300 ms to the eye. Blur 0 to 4 px during the move, back to 0 at rest. Icon: scale 0.8 to 1 with opacity, 200 ms.

### Sound and haptic
None. On native, a light success haptic when the final state is Sent (optional).

### Reduced motion
Instant swap of the label, 120 ms crossfade of the colour. No width tween if it moves other content.

### Accessibility
- The button keeps one accessible name. Put the full current label in `aria-label` or as visually hidden text and mark the animated letters `aria-hidden`. Without this a reader hears letters or old text.
- Announce the result of the action (Sent, Failed) once, in a polite live region, not through the button.
- While pending: `aria-busy` and `disabled` or ignore repeat taps. Do not change width in a way that moves the tap target under a finger: keep the button width stable while pending if the label length is similar.
- Contrast holds in every state.

### Performance
Letters are animated with transform and opacity. Use the library or this approach for words and short labels (up to about 24 characters). Keep one measurement per change, not per frame.

### Code: width morph and shared words (React, Motion)
Words that stay the same in the old and new label are plain text and are not remounted. Only the changed middle is keyed, so only it animates. Class names and `--color-*` variables are placeholders: map them to the project tokens.
```tsx
import { motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";

const SPRING = { type: "spring", stiffness: 300, damping: 30 } as const;

// Split on spaces. Equal leading and trailing words stay plain, the middle animates.
export function diffWords(prev: string, next: string) {
  const a = prev.split(" "), b = next.split(" ");
  let s = 0;
  while (s < a.length && s < b.length && a[s] === b[s]) s++;
  let e = 0;
  while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
  return {
    head: b.slice(0, s).join(" "),
    mid: b.slice(s, b.length - e).join(" "),
    tail: b.slice(b.length - e).join(" "),
  };
}

export function MorphButton({ label, pending, onClick }: { label: string; pending?: boolean; onClick: () => void }) {
  const reduce = useReducedMotion();
  const twin = useRef<HTMLSpanElement>(null);
  const prev = useRef(label);
  const [w, setW] = useState<number | "auto">("auto");
  const [parts, setParts] = useState(() => diffWords(label, label));
  useLayoutEffect(() => {
    setParts(diffWords(prev.current, label));
    prev.current = label;
    if (twin.current) setW(twin.current.offsetWidth);
  }, [label]);
  const sp = (t: string) => (t ? t + " " : "");
  return (
    <motion.button
      type="button"
      onClick={pending ? undefined : onClick}
      aria-label={label}      // one stable name for readers
      aria-busy={pending}
      aria-disabled={pending}
      className="relative h-12 overflow-hidden rounded-full px-6"
      animate={{ width: w }}
      transition={reduce ? { duration: 0 } : SPRING}
    >
      {/* hidden twin gives the target width, includes padding */}
      <span ref={twin} aria-hidden className="invisible absolute left-0 top-0 whitespace-nowrap px-6">{label}</span>
      <span aria-hidden className="block whitespace-nowrap">
        {sp(parts.head)}
        <motion.span
          key={parts.mid}   // only the changed words remount
          className="inline-block"
          initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.2 }}
        >
          {parts.mid}
        </motion.span>
        {parts.tail ? " " + parts.tail : ""}
      </span>
    </motion.button>
  );
}
```
This crossfades whole words, not letters. For shared letters and place value, use `torph` (MIT per its page, re-check the licence file at install; keep its notice with the package; read its README for the current API, spring options and the `cursorIndex` option for typed text). Do not copy its source.

### Test
Step through Continue, Confirm, Sending, Sent, Failed at 0.25x. Shared letters never move. The button never overlaps its neighbours. A reader announces one name. Reduced motion: instant labels.

## B. Card to stepper, and the persistent card

### Use when
- One object identifies a flow (a wallet card, an account, an order) and the person moves through setup, steps or lists with it.
- You want to show that the thing in the header and the thing in the list are the same.

### Skip when
- The object has no visual identity. A card with only text does not need a flight.
- The two screens have very different layouts and the move would cross half the screen with no clear path.

### Layout
- The card element lives above the router (a layout route) and changes variant: full card, stepper header (card shrinks into a progress row), collapsed row, stack.
- Persistent colour: the card colour is the identity of the path. Steps keep it as an accent.
- Stack: cards overlap with a vertical offset of 8 px per card and each deeper card scaled down 4 to 6 percent (proposal). Select one: it moves to the front and the rest reflow. Remove one: it folds and shrinks into the card beneath, and the stack closes up.

### Motion (proposals)
Shared element through Motion `layoutId`, spring 300/30. Stack reflow: spring 400/28 on each card with no stagger, or a stagger of 30 ms for at most five cards. Remove: scale to 0.9 and fade in 200 ms, then close up.

### Sound and haptic
None. Optional light haptic on select (native).

### Reduced motion
Crossfade between variants. No flight, no scale.

### Accessibility
- The stack is a list of buttons (`role="listbox"` only if it behaves as a single select). Selected state in text (`aria-current` or `aria-selected`).
- Move focus to the new front card, or to the heading of the next step, on change.
- Do not rely on the overlap to show order: add a visible position (2 of 4) for readers.

### Performance
Only the visible cards render at full size. Deeper cards are static. Use `layoutId` on at most about five elements at once. Do not mix `layoutId` with large `filter` effects.

### Code (React, Motion)
```tsx
import { LayoutGroup, motion } from "motion/react";

const SPRING = { type: "spring", stiffness: 300, damping: 30 } as const;

export function Card({ id, variant, color }: { id: string; variant: "full" | "header" | "row"; color: string }) {
  const size = { full: "h-48 w-80", header: "h-12 w-20", row: "h-8 w-12" }[variant];
  return (
    <motion.div
      layoutId={`card-${id}`}
      transition={SPRING}
      className={`${size} rounded-2xl`}
      style={{ background: color, borderRadius: variant === "full" ? 24 : 12 }}
    />
  );
}
// <LayoutGroup> wraps the pages that show the card. Render <Card> once per route state,
// the same id in each place. Only one of them is mounted at a time.
```
Sizes above are placeholders: use your own tokens and keep them on the 8 px grid.

### SwiftUI and React Native
- SwiftUI: `matchedGeometryEffect(id:in:)` with a shared `@Namespace`, or `matchedTransitionSource` with `navigationTransition(.zoom)` for push. `.animation(.snappy, value:)` on the stack.
- React Native: Reanimated shared element transitions are experimental in some versions: check the version you use. A safe path is one card component above the navigator that animates its own style.

### Test
Walk setup and back at 0.25x. The card never disappears and reappears. Remove a card: the stack closes without a jump. Reduced motion: crossfade. Reader: focus lands somewhere meaningful after every change.

## C. Smaller mechanics (one line each, no recipe)
From the Family Values essay (Benji Taylor) and archive captions. Numbers are for you to choose and tune.
- Directional tab slide: content moves in the direction of the tab you chose (right tab, content enters from the right).
- Staggered addition: new items enter one after another with a short delay (30 ms, at most five).
- Stealth mode shimmer: a hidden balance that still updates shows a shimmer in place of digits. Keep it off under reduced motion.
- Animated arrow in empty states: one small arrow that points at the action that fills the screen. Stops off screen.
- Confetti after a wallet backup: once, for a rare success, never on money screens that look like errors.
- FAB icon changes by tab: the same button swaps its icon with the icon swap from `spinner-handoff.md`.
- Swap input (Gxuri recreation): two amount fields that trade places. Treat it as the number input twice, with the same keyed cells. Not read in detail.
