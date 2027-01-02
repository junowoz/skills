# Nothing moves by itself

A jump makes people press the wrong thing. Movement is fine when it answers a tap at once. It is a fault when data, a font or a banner causes it.

On a fast computer with a full cache you will not see it. So make it happen first, and then fix what you saw.

## 1. Make it happen

```bash
node scripts/find-shifts.js http://localhost:3000/orders --click "#filter" --video before
```

It loads the page at 390 and 1280 px with an empty cache, a slow connection and a slow CPU. It then names each element that moved, how far, and when. Serve the production build: a development server sends styles in another order.

Then use the page with `--click`: change a filter, save, open what loads late. Most tools stop at the load, and half of the jumps come later. What the script cannot do, try by hand: send a form with errors, wait for a notice, scroll up to older messages.

For a whole app, write the list of screens first, with the ones behind a login, and the few flows people repeat: send a form with a mistake, open a dialog, change a filter. Mark a screen you could not reach as not tried. Then group what moved by what pushed it: one late block in a shared frame shows up on every screen and takes one fix.

- Bad: "I ran the home page. No jumps."
- Good: "12 screens, 3 not tried (no test account). 9 jumps, 2 causes: the late menu group and the banner."

## 2. Find who pushed

The list names what **was moved**. The cause is usually above it or around it, and arrived at that moment.

- Bad: "`h1` moved 80 px, so I gave the `h1` a margin."
- Good: "`h1` moved 80 px down at 1.2 s. The banner above it arrived then. Its place is now reserved."

## 3. Keep its place

| What arrives late | Keep its place |
|---|---|
| Image, video | `width` and `height`, or `aspect-ratio` |
| Font | A fallback adjusted with `size-adjust` |
| List, card | Skeleton with the real size and count |
| Banner, notice | Reserve the space, or lay it over the page |
| Error below a field | Reserve one line |
| Number that changes | `tabular-nums` and room for one more digit |
| "Save" becomes "Saving" | Both labels in one grid cell; the longer sets the width |
| Bold on the active tab | Reserve the bold width, or mark it another way |
| Scrollbar | `scrollbar-gutter: stable` |
| Older messages on top | Hold the scroll position |
| Theme, sidebar state or signed-in header known only in the browser | Read it before the first paint (a cookie on the server, or a small inline script) |
| Page slides sideways when a dialog locks the scroll | `scrollbar-gutter: stable` on the element that scrolls |
| Full height on a phone, as the browser bar comes and goes | `svh` for a first screen, not `vh` |
| Embed, advert, chat button from another company | A box of fixed size around it, or lay it over the page |
| A new filter or page of results | Keep the old rows, dimmed, until the new ones are here. A skeleton is for the first time only |

- **Something that may not come** (a notice, an advert): lay it over the page, or put it below what people are reading. An empty reserved box is a hole.
- **The real size differs each time**: reserve the most common size, and let only what is below the screen move.
- **Do not hide the jump with a fade.** The place was still unknown.
- **Do not hold the whole page back** until everything is here. The jump is gone and the wait is longer.

A fallback font with the same width, so that lines break in the same place. Measure both fonts and do not copy the number:

```css
@font-face {
  font-family: "Body fallback";
  src: local("Arial");
  size-adjust: 104%; /* width of a long sentence in the web font / in Arial */
}
body { font-family: "Body", "Body fallback", sans-serif; }
```

## 4. What the numbers do not see

The browser does not count movement made with `transform`, movement inside an embedded page, text that changes in place in a box of the same size, or anything within half a second of a press. Watch the recording too.

- Bad: "Score 0, so the card is still." It slid with `transform` after the data came.
- Good: "Score 0. In the video the card still slides once, 900 ms after load."

## 5. Prove it

Run the same command again with `--video after`. Report:

| Width | When | Moved | Pushed by | Before | After |
|---|---|---|---|---|---|
| 390 | 1.2 s | title and list | banner | 80 px down | 0 |

A score under 0.1 is what search engines call good. It is not the goal: a small score can still be the button under someone's thumb. Say what you could not try, such as a real phone or a page behind a login.

## Sources

Emil Kowalski's public skill on layout shift showed the value of covering every screen and flow, and of naming what the measure misses. The text and the choices here are ours.
