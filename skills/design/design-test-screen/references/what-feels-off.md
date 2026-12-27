# What feels off, and the standard fix

The scan finds what can be measured. This list is what to look for by eye in the
screenshots and while driving the page. Each line: the symptom, then the fix.

## Widths

- **320 to 414 px**
  - A row of two buttons wraps into two ragged lines → stack them full width, primary first.
  - A heading breaks leaving one word alone → `text-wrap: balance`, or a shorter size step for phones.
  - Side margin under 16 px, or different margins between sections → one page inset token.
  - A table or a code block makes the page scroll sideways → wrap it in its own `overflow-x: auto` box, or turn rows into cards.
  - A long word, email or URL pushes its card wider → `overflow-wrap: anywhere` and `min-width: 0` on the flex or grid child.
  - Text over an image becomes unreadable when the image crops → set `object-position`, or move the text out of the image.
- **Between breakpoints (600 to 1000 px)**
  - Two columns that are each too narrow (cards under 280 px, forms under 320 px) → keep one column until both fit.
  - The desktop navigation and the phone menu both show, or neither does → one breakpoint for both rules.
  - A sidebar takes half the screen → collapse it below the width where the content gets under 480 px.
- **1440 and 1920 px**
  - Lines of text longer than about 75 characters → a max width on the text column (60 to 72ch).
  - A small island of content in a sea of background → a content max width that matches the header edges, and sections that use the row.
  - Cards stretched to 600 px with three words inside → cap the card width or add columns.
  - A hero image or canvas upscaled and blurry → a larger source or a `max-width`.
  - Content hugging the left with the right half empty → centre the container or give the right column a job.

## Touch

- A menu, tooltip or action that only appears on hover → show it always on touch, or open it with a tap. If it costs money, deletes or sends, add the confirmation or undo in the same fix.
- Hover style that stays painted after a tap → put hover rules inside `@media (hover: hover)`.
- Targets under 44 px, or two targets closer than 8 px → grow the hit area with padding or a pseudo-element, not the icon.
- A grey flash on tap → `-webkit-tap-highlight-color: transparent` plus a real pressed state (`:active` scale 0.97).
- A drag (slider, reorder, chart) that also scrolls the page → `touch-action: none` (or `pan-y`) on the handle only.
- A horizontal carousel that steals vertical scroll → `touch-action: pan-x` on the track, `overscroll-behavior-x: contain`.
- A field under 16 px zooms the page on iOS → 16 px on phones.
- The keyboard covers the field or the submit button → `dvh` units, `scroll-margin-bottom`, the action inside the scroll area.
- A fixed bottom bar hides the last item or sits under the home indicator → `position: sticky; bottom: 0` in a column that fills the screen, so the bar keeps its own space even when it wraps to two lines, plus `env(safe-area-inset-bottom)`. Bottom padding equal to the bar works only while its height is fixed.
- A full screen built with `100vh` is cut by the browser bars → `100dvh` (with a `vh` fallback).
- Long press selects the label of a button → `user-select: none` on controls.
- A dialog whose close button is out of thumb reach, or that cannot be scrolled → a sheet from the bottom with the action in the lower third.
- Double tap sends twice → disable the control and show the pending state on the first tap.

## Throttled 3G

- Blank page at 1 s and 3 s → server-render or statically render the shell; show the header and a skeleton of the real layout.
- A spinner alone for more than a second → a skeleton with the final dimensions, and words after 4 s ("Loading your route…").
- The layout jumps when an image, the font or late data arrives → `width`/`height` or `aspect-ratio` on media, `font-display: swap` with a metric-matched fallback, reserved height for late blocks.
- Text invisible until the web font loads → `font-display: swap` and preload only the fonts above the fold.
- The primary button does nothing visible after a tap → pending state within 100 ms (label change or inline spinner), control disabled, the screen stays usable.
- An error after a timeout shows nothing, or a raw message → say what happened and how to retry, keep what the person typed.
- A hero video, canvas or animation library blocks the first paint → load it after the content is visible; a static first frame until then.
- Images of several megabytes on a phone → responsive `srcset`, modern formats, lazy loading below the fold.
- Everything waits for one slow request → render what is known and stream the rest.
- Animations stutter with the CPU slowed 4 times → animate only `transform` and `opacity`; drop blur and large shadows from moving layers.

## After every fix

- Compare the pair at full size. If the difference cannot be seen, re-frame with `--selector`.
- Check the same screen one width up and one width down: most phone fixes are made with a rule that also matches tablets.
- Check dark mode if the project has it; a new surface or border often has no dark value.
