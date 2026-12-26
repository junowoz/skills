# Tabs overview and reorder

Source: Family clips of the in-app browser (start page to tab overview, reorder tabs by drag, contextual education trays), listed on familyui.com. Captions only, no code read. This file is thinner than the others on purpose: fewer mechanics were described. Numbers are our proposals.

## Use when
- A person holds several open things (pages, wallets, documents) and needs a bird's eye view to switch or reorder.
- The current view can shrink into a card in a grid, and the card can grow back.

## Skip when
- Two or three items: use a segmented control.
- Content that cannot be shown as a small live or static preview.

## Trigger
Tap on the tabs button. Long press and drag a card to reorder. Tap a card to open it. Tap close on a card to remove it.

## Layout
- Overview: a two column grid of cards (8 px gaps; grid reorder is not solved in the code below, read the note there), each card a scaled snapshot of the page with a title row and a close button.
- Opening a card: the card grows to the full screen (shared element). Closing the page: it shrinks back into its card.
- The new tab card sits first or last by product rule. Say which and keep it.
- The start page (new tab) is a card like any other.

## Motion (proposals)
| Part | Motion |
|---|---|
| Page to card | shared element, spring 300/30, about 300 ms to the eye. Corner radius animates from the screen radius to the card radius |
| Card to page | the reverse |
| Reorder | the dragged card lifts (scale 1.05) and follows the finger. Others reflow with spring 400/28 as it passes their centre |
| Remove | card slides out sideways (or up) and fades in 200 ms, neighbours close the gap with a layout animation |
| Snapshot | take it when leaving the page, not on every frame |

## Sound and haptic
None by default. Native: a light tick when a card passes a slot and a light impact on drop. Visual twin: the reflow.

## Reduced motion
Crossfade between page and overview. Reorder still follows the finger. Removal fades in place.

## Accessibility
- The overview is a list of buttons with the page title and "Close" buttons with names ("Close Pricing page").
- Reorder has a button twin: "Move earlier" and "Move later" in a menu, with a live region announcing the new position.
- After close, focus goes to the next card or to the new tab button.
- Touch targets 44 px or more, even on small cards.

## Performance
Snapshots are static bitmaps, not live pages, in the overview. Keep at most about 12 full size snapshots in memory and drop the rest to small ones. Animate transform and opacity. Use `Reorder.Group` from Motion or a layout animation on the list items.

## Code (React, Motion)
Variable names are placeholders: map them to the project tokens.

Working shape: a single column reorder with removal. A two column grid is NOT solved here (see below).
```tsx
import { AnimatePresence, Reorder, useReducedMotion } from "motion/react";
import { useState } from "react";

type Tab = { id: string; title: string };
const SPRING = { type: "spring", stiffness: 400, damping: 28 } as const;

export function TabList({ initial }: { initial: Tab[] }) {
  const reduce = useReducedMotion();
  const [tabs, setTabs] = useState(initial);
  return (
    <Reorder.Group as="ul" axis="y" values={tabs} onReorder={setTabs} className="flex flex-col gap-2">
      <AnimatePresence initial={false}>
        {tabs.map((t) => (
          <Reorder.Item
            key={t.id} value={t} as="li" layout="position"
            transition={reduce ? { duration: 0 } : SPRING}
            whileDrag={reduce ? undefined : { scale: 1.05 }}
            exit={{ opacity: 0, x: reduce ? 0 : 48, transition: { duration: 0.2 } }}
            className="rounded-2xl bg-[var(--color-surface)] p-2"
          >
            <button type="button" className="block w-full text-left">{t.title}</button>
            <button type="button" aria-label={`Close ${t.title}`} onClick={() => setTabs((s) => s.filter((x) => x.id !== t.id))}>Close</button>
          </Reorder.Item>
        ))}
      </AnimatePresence>
    </Reorder.Group>
  );
}
```
Two column grid: not solved here. `Reorder.Group` moves along one axis only. For a grid, compute the target slot from the pointer position (column = floor(x / cellWidth), row = floor(y / cellHeight)), move the item in the array at that index, and let `layout` animate the others. Build it, then test on touch before you promise it.

Page to card, the core of this recipe: one element with a `layoutId`, and a corner radius that animates with it.
```tsx
import { motion } from "motion/react";

// The same layoutId is mounted in one place at a time: the full page, or the card in the grid.
export function Page({ id, open, children }: { id: string; open: boolean; children: React.ReactNode }) {
  return (
    <motion.div
      layoutId={`tab-${id}`}
      style={{ borderRadius: open ? 0 : 16 }} // set in style so Motion corrects the radius during the layout move
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className={open ? "fixed inset-0" : "aspect-[3/4]"}
    >
      {children}
    </motion.div>
  );
}
```
Keep the page content from stretching during the move: render the card as a snapshot image and the page as live content, and crossfade at the middle of the move.

## SwiftUI and React Native
- SwiftUI: `LazyVGrid` with `matchedGeometryEffect` or `navigationTransition(.zoom)`; `.draggable` and `.dropDestination` or `onMove` for reorder.
- React Native: a sortable grid library built on Reanimated (check licence and maintenance), or your own with a `Pan` gesture.

## Test
1. Open and close a tab at 0.25x: the card grows and shrinks from the same place, radius animates.
2. Reorder on touch and with the menu twin. Order persists after reload.
3. Remove the last tab: a new empty tab appears, never an empty screen.
4. Reduced motion: crossfade only.
