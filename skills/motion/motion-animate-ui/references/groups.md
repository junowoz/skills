# When several things move

Smooth parts do not make a smooth whole. When ten things move, the person watches a show and waits. Most of the work here is taking movement away.

## 1. Give each element one role

| Role | Example | Motion |
|---|---|---|
| **Leads** | The new view, the item that was touched | The largest move, first |
| **Follows** | Its subtitle, its action | Smaller, a little later |
| **Appears** | Badge, divider, background | A fade, or nothing |
| **Holds** | Everything else | Still |

Two leads mean the screen has two main things. Fix that in the design: motion cannot choose for you.

**One entrance for one container.** When a panel slides in, its content is already inside. Panel first and rows after makes people wait twice.

## 2. Say how each pair relates

- **Together** is the default: same moment, same family of times.
- **Overlap** when reading order matters: the next starts while the first still moves.
- **In line** only when both at once would look wrong, such as a tick drawn in a box that is not there yet. Even then, start slightly before the first one ends.
- **Carried**: move the parent and let the children travel with it.

- Bad: `delay: index * 0.1` for 20 rows. The last row arrives after two seconds.
- Good: 20 to 40 ms between the first five, the rest with the fifth, **under 200 ms in total**. No stagger in menus, tabs or anything opened many times a day.

Equal gaps look mechanical. Let gaps shrink, and let the lead travel 12 px, the next 8, the rest 4.

## 3. Someone leaves, the others close the gap

Take the leaving item out of the layout when it starts to leave. Its neighbors move while it fades. If they wait, the pause between two smooth moves is what people feel.

Swapping two views in one box is the same: the old fades as the new appears and the box changes size, in one move. If both are dense and the box changes a lot, let the old one go first, in 100 ms.

## 4. Direction means something

Forward comes from the right and back from the left (mirrored in right-to-left languages). A view opened from an item grows from that item. Give the leaving view the new direction as well, or Back slides the wrong way.

Closing has no order. Everything goes at once, because the person has already left.

## 5. Match the size of the change

A box that grows by 20 px and one that grows by 400 px should not take the same time. Derive it and clamp: `clamp(120ms, distance / 2, 280ms)`, with the distance in pixels. For three or four known states, set each by hand.

## 6. Extra effects land with the cause

A spark, a sound or a haptic belongs to the moment something lands, not to the click that started it. A loop that invites a tap waits a few seconds, runs rarely, and stops when the person starts.

## Write it down before you code

| Element | Role | Starts | Lasts | Moves |
|---|---|---|---|---|
| Order summary | Leads | 0 | 240 ms | fade, 12 px up |
| Pay button | Follows | 40 ms | 200 ms | fade, 8 px up |
| Discount badge | Appears | 40 ms | 120 ms | fade |
| Item list | Holds | | | |

Then list what you decided to keep still, and why. With reduced motion everything appears together in one fade.
