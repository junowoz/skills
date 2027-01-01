---
name: motion-animate-ui
description: "Decide, build, fix and review motion in an app or website: whether something should move, how long, on what curve, in what order, how it survives interruption, gestures, smoothness and reduced motion, with build recipes for trays, morphing buttons, amount inputs, drag to trash, chart scrub and more. Use it when someone says 'animate this', 'add motion', 'review the animations', 'it feels slow', 'it jumps', 'janky', 'too much animation', 'what is this effect called', 'drawer', 'swipe to dismiss', 'stagger', 'text morph', 'spinner', 'haptics', 'faz uma animação', 'anima isso', 'está travando', 'transição', 'gaveta', 'arrastar' or 'haz una animación'. For animated videos use video-animate-explainer."
license: MIT
metadata:
  author: junowoz
  summary: "Decides, builds, fixes and reviews interface motion, with recipes for common interactions"
---

# Animate the interface

Motion is there to answer a question the person has: Did it hear me? Where did that go? What changed? When there is no question, there is no animation. That is a good result, not a missing one.

The project's own motion tokens win. The numbers here are for projects that have none. They are our starting values, so tune them by eye.

## Pick the job

| Job | Do | Read | Edits code |
|---|---|---|---|
| Animate something new | The six decisions below, then build | the recipe, if one fits, and `references/interruption.md` | Yes |
| "It feels slow" | Find the wait, then shorten or hide it | `references/timing.md` | Yes |
| "It jumps", "clicks are ignored" | Interrupt it halfway and fix the cause | `references/interruption.md` | Yes |
| Several things move | Give each one a role | `references/groups.md` | Yes |
| Drag, swipe, sheet, hold | Finger first, physics after | `references/gestures.md` | Yes |
| "It stutters" | Find what each frame costs | `references/smoothness.md` | Yes, after the cause is measured |
| "Too much moves", take motion out | Put each one on trial, then cut without breaking what waited for it | `references/remove.md` | Yes, and only takes away |
| "What is this effect called?" | Give the name, and the closest other one | `references/names.md` | No |
| Review a change or a whole app | Findings with file and line | `references/review.md` | No, unless they ask for the fixes |

Say which job you picked in one line and start. When "the motion feels wrong" could mean too much, too little or badly built, look at the screen first. Ask one question only if that does not settle it.

**A whole app, in this order:** take out, review what stays, fix what jumps, fix what stutters, and only then add. *Why:* nobody should tune an animation that is about to go, and a new one hides the faults of the old ones.

## The six decisions, in order

An early "no" saves all the work after it.

### 1. Should it move?

Count how often one person sees it.

| Seen | Motion |
|---|---|
| All day: typing, shortcuts, command menu, table rows | None. The hundredth time it is only a delay |
| Many times a day: menus, tabs, hover | A short fade or nothing |
| Sometimes: dialog, sheet, toast | Normal |
| Rarely: first run, a real success | Room for one playful moment |

A surface opened by a shortcut does not animate, because the hand is already on the next key. What the action changes in the content still may: a task added with Enter can enter its list.

**When the person asked for it by name**, they decide. Do the smallest version that answers the request, such as a 100 ms fade of the backdrop with the panel there at once. Say in the first lines of the report why it is small, and what the next step up would be. Never drop it in silence.

### 2. What does it say?

Finish the sentence "It moves so that the person knows ___." Good endings: the tap was heard; this came from that button; this item moved there; the state is now on. "It looks nice" is a good ending only in the last row of the table. Never move numbers or text while someone reads them.

### 3. What changes?

`transform` and `opacity`. They change the picture and not the page, so nothing around them has to be measured again. `clip-path` is fine for a reveal. Animate height only for one panel that opens in place, with a measured number or the grid row in `references/lists.md`.

- Things arrive from nearly there: `scale(0.96)` and a fade (0.98 for a dialog, because it is larger), or 8 px of travel. From `scale(0)` they seem to come from nowhere.
- A menu or popover grows from its button (`transform-origin`). A dialog grows from its center, because no button owns it.
- What entered from the right leaves to the right.

### 4. How long, on what curve?

One scale for the whole product. A UI animation ends within **300 ms**.

| What | Time |
|---|---|
| Press, hover | 100 to 150 ms |
| Tooltip, menu, toggle, small swap | 150 to 200 ms |
| Dialog, sheet, step change | 200 to 300 ms |
| Leaving | about two thirds of arriving |

```css
:root {
  --ease-enter: cubic-bezier(0.16, 1, 0.3, 1);   /* arrives fast, settles */
  --ease-move:  cubic-bezier(0.65, 0, 0.35, 1);  /* moves by itself: a carousel, a tour */
  --ease-exit:  cubic-bezier(0.5, 0, 0.75, 0);   /* only for something leaving that nobody waits for */
  --time-fast: 120ms;  --time-base: 180ms;  --time-slow: 280ms;
}
```

Use `--ease-enter` for everything the person started, closing and rows that make room included: its first frame already shows the answer. A slow start on a response reads as lag. `linear` is for spinners, progress and holds, where time itself is the content.

Why these numbers, springs and the exceptions: `references/timing.md`.

### 5. What if they change their mind?

People close a menu while it opens. The motion turns around from where it is, and no click is lost. Use CSS transitions or springs, which start from the current value. `@keyframes` start from their first frame, so keep them for loops and one-time entrances.

### 6. What if they asked for less motion?

Ships in the same change. Keep the state change, the color and a 120 ms fade. Drop travel, scale, bounce, blur and shake. A drag still follows the finger, because the person is making that movement.

```css
/* change the values, not the rules: a more specific open state cannot win against this */
:root { --panel-scale: 0.96; }
@media (prefers-reduced-motion: reduce) {
  :root { --panel-scale: 1; --time-base: 120ms; --time-slow: 120ms; }
}
```

- Bad: `.panel { transition: opacity 120ms }` in the media query. `.panel[data-open]` still sets 180 ms, and `visibility` is lost from the list, so closing cuts.

Hover motion goes inside `@media (hover: hover) and (pointer: fine)`, because a tap leaves hover stuck on a phone.

## Good and bad

| Bad | Good | Why |
|---|---|---|
| `transition: all 400ms ease-in-out` | `transition: transform 180ms var(--ease-enter), opacity 180ms var(--ease-enter)` | `all` also animates what you add next month |
| Eight menu rows appear one after another | The menu appears, rows inside it | People wait for the row they already know |
| A page scales and fades on each tab | Content swaps at once, only the marker moves | The marker says where you are; the rest was delay |
| `disabled={isAnimating}` | The click reverses the motion | A lost click feels broken |
| A spinner at once | Nothing for 150 to 300 ms, then a spinner | A flash of spinner makes a fast answer look slow |
| Confetti on each saved form | Confetti once, when the first project ships | A reward for everything rewards nothing |

## Build recipes

Open one only when the interaction matches. Each says when to use it and when to skip it.

| Interaction | File |
|---|---|
| Amount typed with moving separators, over the limit | `references/number-input.md` |
| Tray that changes height between steps | `references/tray.md` |
| Button or text that morphs, card to stepper | `references/text-and-card.md` |
| Color and emoji picker | `references/picker.md` |
| Drag to trash, with undo | `references/trash.md` |
| Chart scrub and range change | `references/chart-scrub.md` |
| Spinner that becomes the result, icon swaps | `references/spinner-handoff.md` |
| Slide to confirm | `references/slide-to-claim.md` |
| QR code styles, dot grids | `references/qr-customise.md` |
| Tabs overview, reorder | `references/tabs-overview.md` |
| One-time code, password strength | `references/otp-password.md` |
| Sound, haptics, reduced motion, access | `references/feedback-policy.md` |
| SwiftUI and React Native | `references/platform-notes.md` |
| Rows added, removed, moved, with code; reordering; feeds | `references/lists.md` |
| Menu, dialog, sheet, toast, card to detail, page change | `references/surfaces.md` |
| Faults with the Motion library in React | `references/motion-library.md` |

The recipes use placeholders for color, radius and type. Map them to the project's tokens.

## Before you finish

- [ ] The sentence in decision 2 is in the pull request or the report.
- [ ] Played at a quarter of the speed: nothing teleports, what is shared stays still.
- [ ] Interrupted at the start and near the end. It turned around and no click was lost.
- [ ] Reduced motion on: the state still changes.
- [ ] Drag and touch tried on a real phone, or marked as not verified.
- [ ] Times and curves come from tokens, in one place.
- [ ] `node <this skill's folder>/scripts/check-motion.mjs <src folder or file>` has no error.

Report in a few lines: what moves and why, time and curve, what you decided not to animate, and what only a person can judge by feel. See `examples/before-after.md`.

## The checker

`scripts/check-motion.mjs <folder or file> [--max-ms 300] [--json]` needs only Node. It skips hidden folders. It reports `transition: all`, layout properties in transitions, `ease-in` on responses, entrances from `scale(0)`, long durations, sound or vibration without a guard, and motion with no reduced-motion path. It finds patterns, not feel: a pass does not replace the list above.
