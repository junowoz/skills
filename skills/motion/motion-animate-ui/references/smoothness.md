# Smooth on a normal phone

A 60 Hz screen gives 16.7 ms for each frame and a 120 Hz screen gives 8.3. Your laptop hides the problem, so the standard is a mid-range phone.

## What a frame costs

| Changes | The browser must | Cost |
|---|---|---|
| `transform`, `opacity` | Move a finished layer | Low |
| `color`, `box-shadow`, `border-radius` | Draw again | Medium |
| `width`, `height`, `top`, `margin`, `padding` | Measure the page and draw again | High |

Replace: size by `scale`, position by `translate`, a growing shadow by the opacity of a second shadow layer.

## Where it runs

Script shares one thread with rendering, data and parsing. CSS transitions and the Web Animations API can run `transform` and `opacity` outside that thread. So motion that plays **while the page is busy** (route change, first load, saving) belongs in CSS. Layout animations from a library are fine when nothing else happens.

## Find the cause, then change code

1. Is it another property than `transform` or `opacity`? Look inside `transition: all`.
2. Does it stutter only while loading or navigating? The thread is busy.
3. Is component state set in a pointer, scroll or frame handler? Write to the element.
4. Does it get worse as the list grows? A CSS variable on a parent recalculates each child, or too many items animate.
5. Is there a large blur, or `backdrop-filter` on something that moves? Keep blur at 4 px on small things.
6. Does the script read a size and then write one, in a loop? Read everything first and then write.
7. Does it shift by one pixel at the start or the end? Now `will-change: transform` helps, on that element, removed after.

- Bad: "Added `will-change` everywhere, it seems smoother."
- Good: "The drawer animated `height` with 60 rows inside. It now moves with `translateY`. Long frames on a mid-range phone went from 14 to 0 in the recording."

## Prove it

Record in the browser's Performance panel, with the phone connected. A slowed-down desktop CPU does not imitate a weak GPU or little memory. If you only read the code, write "not measured".

Loops stop off screen and in a hidden tab.
