# Delete to trash

Source: clips on a skeuomorphic trash (60fps and Family accounts, as listed on familyui.com), a recreation using an arc path helper from the Motion library (reported by its author, mid 2026, not verified by us), Family's note that a sound plays when items drop in the trash (Family Values essay, by Benji Taylor). Numbers are our proposals.

## Use when
- A person drags a thing (a token, a card, a file) to hide, favourite or delete it, and the action is reversible.
- The delete is a moment worth a small show, in a consumer or creative product.

## Skip when
- Bulk admin tools, tables, finance records and anything audited. Use a plain delete with a confirm or an undo.
- The delete cannot be undone and the drag is easy to do by accident.
- Touch lists where swipe to delete is the platform habit. Use that.

## Trigger
Pointer down on the item starts a lift. Drop over the target deletes. Drop elsewhere returns the item.

## Layout
- The item lifts: scale 1.05 and a larger shadow (theme token).
- The target (trash, star, hide) is visible only while dragging, or always at the edge. It highlights when the item is over it (scale 1.1, colour change).
- A button twin always exists: a menu item "Delete" on the item.

## Motion (proposals)
| Part | Motion |
|---|---|
| Lift | scale 1.05, shadow grow, spring 400/28 |
| Over target | target scales 1.1, 150 ms |
| Drop on target | the item follows a curved path into the opening: x with ease-out, y with ease-in gives a simple arc. 300 ms. Shrinks and fades into the opening |
| Can reaction | small nudge (rotate 4 degrees, back) or lid hop, 200 ms |
| Several items | each follows after the last with a 40 ms offset, up to five |
| Not over target | spring back to the original place, spring 300/30 |

## Undo and data
Move the data to a trash state first, show an undo toast for about 5 seconds (our proposal), and delete for real later on the server through the normal retention rule. A removal deletes the related data too: do not leave orphans.

## Sound and haptic
- Sound: off by default. If the person turns it on, a short, quiet drop sound at 0.3 volume at most, played on the drop. Never on pickup. Respect the mute switch (iOS web audio follows the ringer in some cases: do not depend on it).
- Haptic (native only): one medium impact on drop. Visual twin: the can reaction.
See `feedback-policy.md`.

## Reduced motion
The item fades out in place in 120 ms. No arc, no lift scale, no can shake. The undo toast stays.

## Accessibility
- Drag is never the only way. Provide a Delete button or menu item, reachable by keyboard.
- Announce the result in a polite live region ("Moved to trash. Undo.") and make Undo focusable.
- Do not move focus into a void: after delete, focus the next item.
- Drag targets are 48 px or more.

## Performance
Animate transform and opacity only. The shadow change can use a pre-rendered layered shadow with opacity, not an animated blur. One item moves at a time on the main thread.

## Code (React, Motion)
```tsx
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { useRef } from "react";

const FLIGHT_S = 0.4;

export function Draggable({ onDelete, trashRef, children }: {
  onDelete: () => void;
  trashRef: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  const el = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const s = useMotionValue(1);

  async function end() {
    const a = el.current!.getBoundingClientRect();
    const t = trashRef.current!.getBoundingClientRect();
    const over = a.left < t.right && a.right > t.left && a.top < t.bottom && a.bottom > t.top;
    if (!over) {
      animate(x, 0, { type: "spring", stiffness: 300, damping: 30 });
      animate(y, 0, { type: "spring", stiffness: 300, damping: 30 });
      return;
    }
    if (reduce) { onDelete(); return; }
    const dx = t.left + t.width / 2 - (a.left + a.width / 2);
    const dy = t.top + t.height / 2 - (a.top + a.height / 2);
    await Promise.all([
      animate(x, x.get() + dx, { duration: FLIGHT_S, ease: "easeOut" }),
      animate(y, y.get() + dy, { duration: FLIGHT_S, ease: "easeIn" }),
      animate(s, 0, { duration: FLIGHT_S, ease: "easeIn" }),
    ]);
    onDelete();
  }

  return (
    <motion.div
      ref={el}
      drag
      dragMomentum={false}
      style={{ x, y, scale: s }}
      whileDrag={{ scale: reduce ? 1 : 1.05 }}
      onDragEnd={end}
    >
      {children}
    </motion.div>
  );
}
```
Easing x out and y in makes the item travel sideways first and fall at the end, which reads as an arc. If you use a library arc helper, check it exists in your installed version first.

## SwiftUI and React Native
- SwiftUI: `DragGesture` with `.onEnded` checking the target frame, `withAnimation(.easeIn)` for the flight, `.sensoryFeedback(.impact, trigger:)`. Prefer `.swipeActions` for list rows.
- React Native: Gesture Handler `Pan` with Reanimated; `expo-haptics` impact. Swipe row delete is the platform habit for lists.

## Test
1. Drop on target, drop beside it, drop and undo. Each works with mouse, touch and keyboard (Delete button).
2. 0.25x replay: item lifts, arcs into the can, can reacts after arrival, not before.
3. Reduced motion: item fades, undo toast appears.
4. Sound off by default. Turn on: one quiet sound per drop, none on pickup.
5. After undo the item returns to its old place in the list.
