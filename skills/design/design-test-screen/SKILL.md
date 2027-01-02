---
name: design-test-screen
description: "Test a web screen the way people really get it (many widths, touch, a slow 3G connection and the worst realistic data), then fix what breaks and keep a before and after screenshot of every fix. Use it when someone says 'test this in the browser', 'test at different widths', 'try it on mobile', 'slow connection', 'does it work on a phone', 'responsive check', 'QA this screen', 'break this screen', 'long names', 'empty and error states', 'testa no celular', 'testa com dados reais' or 'pruébalo en el móvil', and before shipping any screen that people open on a phone. It covers what a desk review never sees. For pixel alignment use design-fix-layout."
license: MIT
metadata:
  author: junowoz
  summary: "Tries to break a screen with real use: long data, sizes, states"
---

# Test the screen

A screen reviewed on a fast laptop with a mouse has been seen by nobody who will
use it. Most people open it on a phone, with a thumb, on a connection that takes
seconds, with data nobody tidied. This skill reproduces those four conditions, fixes what they expose and
leaves evidence: **one before and one after screenshot for every fix, and a summary**.

Files:
- `scripts/test-screen.js`: `scan` (all widths, touch, 3G filmstrip and timings),
  `shot` (one numbered before or after screenshot) and `report` (summary and pairs page).
- `references/worst-case-data.md`: a fixture that breaks names, amounts, dates, lists
  and media, and what to do with each break. Use it for condition 4.
- `examples/before-after.md`: three findings written well, and the same three written badly.
- `references/phone-web.md`: why a page feels like a website on a phone, with the fix for each cause.
- `references/what-feels-off.md`: what to look for by eye in each condition, with the
  standard fix. Read it before judging screenshots.

## Default mode: fix, then prove it

Unless the user asks only for a report, the run ends with the screens fixed.

1. **List what to test.** The screens the change touches, plus every state that
   changes layout: empty, loading, error, long content, signed out, the open menu,
   the open sheet or dialog. A list of five URLs with no states is not a test.
2. **Serve a production build.** With no build step, the server the project has is the real one: say so. `next dev`, Vite dev and other dev servers send
   unminified bundles, so a 3G measurement of them means nothing. Build and serve the
   real output (the project's preview command). Say which one was used.
3. **Scan.** Run `scan` on every URL (see below). It gives the mechanical findings
   and the screenshots for step 4.
4. **Look.** Open the screenshots yourself: every width for each screen and the 3G
   filmstrip. The script cannot see "feels off": use `references/what-feels-off.md`.
   Then drive the flows by touch (tap, drag, scroll, type) with Playwright; a page
   that only loaded was not tested. For each action that costs something (money, a
   delete, a message to someone), do the two taps below in "Touch".
5. **Write the list before fixing.** Sort it: lost or false data and accidental actions first, looks last. One row per defect: screen, condition (width,
   touch, 3G), what is wrong, the measurement or the screenshot that shows it.
6. **Fix one defect at a time**, each with its pair:
   - take `shot --phase before` **before touching the code** (same URL, width, state);
   - fix in the code: token first, then the shared component, then the screen;
   - take `shot --phase after` with exactly the same flags;
   - look at both images. If the after does not show the difference, the fix is not
     done or the shot frames the wrong thing.
   - add the entry to `fixes.json` (format below).
   When several defects live in the same lines, take all the before shots first and fix
   them together. Say so in the report, because each after then shows every fix.
7. **Scan again** all screens, not only the fixed ones: a fix at 375 px often breaks
   768 px. Repeat until clean, at most 5 rounds; then report what is left and why.
8. **Run the project's own checks** for what was touched (types, lint, tests).
9. **Report** with `report`, and send the summary (format below).

Ask first only when a fix changes a product decision (removing content, changing
copy with legal or commercial meaning, a new price or rule). Layout, sizing, loading
states, touch targets and wrapping need no confirmation.

**A fix that makes a costly action easier to reach also makes it safe.** Refund, delete,
pay, send: when you bring it out of a hover state or make it larger, add in the same fix
an undo, or a confirmation that names the thing and the amount, and block the second
request on both sides. This is not a product decision to leave open: without it the fix
creates a worse defect than the one it removes. Report it as a choice they can change.

- Bad: Refund is now always visible and one tap sends the money. "Please decide."
- Good: Refund is visible and asks "Refund $24.00 to Ana Lima?". A second tap sends nothing.

## The four conditions

### 1. Widths
Default set: **320, 375, 414, 768, 1024, 1280, 1440, 1920**. 320 is the narrowest
phone still in use; 1920 shows what a wide monitor does to line length and to
content that was only centred. Add the real width of the user's window or pane when
it is known. `--sweep` also resizes every 20 px from 320 to 1920 looking for
horizontal overflow, because layouts break between breakpoints (600 to 900 px is
where most do), not on them.

### 2. Touch emulation
Below 1024 px the scan uses a touch context: `hasTouch`, `isMobile`, a phone user
agent, so `(hover: none)` and `(pointer: coarse)` match and hover rules do not run.
The scan prints a warning if they do not match (positive control). It checks 44 px
targets and 16 px inputs (a smaller input makes iOS zoom the page). What it cannot
check, you drive: use `locator.tap()` and `page.touchscreen`, never `click()` or
`hover()`, for menus, sheets, drags, sliders and carousels, and confirm that nothing
depends on hover, that a drag does not scroll the page, and that a fixed bar or the
keyboard does not cover the field or the primary action.

Two taps for an action that hides until hover, or that costs something:
- **Blind tap**: tap the place where the hidden control would be (`page.touchscreen.tap`),
  and look at the requests. The first tap can show the control and press it at once, so
  the person triggers something they never saw. Checking only that it is invisible misses this.
- **Double tap** with the request slowed: one request, and the control shows it is running.

```js
// page: a touch context at 375 px. box: where the hidden control sits. Point it at a stub, never at real money.
const sent = [];
page.on("request", (r) => { if (r.method() !== "GET") sent.push(r.url()); });
await page.route("**/api/**", async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); r.continue(); });
const x = box.x + box.width / 2, y = box.y + box.height / 2;
await page.touchscreen.tap(x, y);                          // blind tap
await page.waitForTimeout(150);
console.log("blind tap sent", sent.length);                // must be 0
sent.length = 0;
await page.reload();                                       // start clean, then go to the last step
await confirm.tap(); await confirm.tap({ force: true });   // double tap on the control that sends
await page.waitForTimeout(2000);
console.log("double tap sent", sent.length);               // must be 1
```

After a tap, wait 150 ms before you check what is visible: a hover state can flash for
one frame and give a false pass.

### 3. Throttled 3G
The 3G pass loads each URL at 375 px touch with Chrome's "Fast 3G" preset
(1.6 Mbit/s down, 750 kbit/s up, 562 ms latency) and the CPU slowed 4 times, and
saves a filmstrip: 1 s, 3 s and settled. `--net slow-3g` is the harsher preset. It
reports load time, LCP, CLS, requests and kilobytes. Read the filmstrip: what does
the person see at 1 s and at 3 s? A blank page, a spinner with no words, a layout
that jumps when the font or an image arrives, or a button that can be tapped twice
because nothing shows the request is running are all defects, even if the settled
screenshot is perfect. For in-page requests (submit, save, next step) throttle the
same way and capture the pending state.

### 4. The worst realistic data
Demo data is tidy: short names, round amounts, five rows. Real data is not, and a layout
that was only seen with tidy data breaks in production, where a customer finds it. Feed
the screen the fixture in `references/worst-case-data.md` through the same door the demo
data uses (a mock, props, an API stub), never by editing the markup, because edited
markup tests a screen that does not exist. Then run the scan again on that state.

- Good: the stub returns a 60-character name; at 320 px it wraps and the row menu stays reachable.
- Bad: "handles long names", with no value, width or screenshot.

## Commands

```bash
FT=<this skill's folder>/scripts/test-screen.js

# 1. scan: every width, touch below 1024, then the 3G filmstrip. One table per URL.
node $FT scan http://localhost:4319/home http://localhost:4319/account --out qa --sweep

# 2. one fix = one pair, same flags both times
node $FT shot http://localhost:4319/account --id 3 --name plan-row-overflow --phase before --width 320 --out qa
#    ...fix the code, rebuild...
node $FT shot http://localhost:4319/account --id 3 --name plan-row-overflow --phase after --width 320 --out qa

# 3. summary.md and pairs.html (fails if a pair or a note is missing)
node $FT report --out qa --title "Account and Home, screen test"
```

Useful `shot` flags: `--selector css` frames one element (best for small defects:
a full page at 1920 px hides a 4 px problem), `--full` captures the whole page,
`--net 3g` captures under throttling, `--eval "js"` runs code before the capture
(open a menu, scroll, fill a field) and `--height` sets the viewport height.
`--cookie name=value` signs in, or picks a state when a stub server reads it (`references/worst-case-data.md`). Repeat it for more than one.
When the app sends the browser to its login, `scan` and `shot` stop with an error, so a login page never passes for the screen you asked for.
`--settle 3000` limits the wait for the network: use it when you hold a request open on purpose.
In `scan`, `--allow-status 500` accepts the failure you caused to see the error state. Playwright missing: `NODE_PATH=<project>/node_modules`.
States that need several steps: write a short Playwright script that reuses the
same viewport and saves to `<out>/fixes/NN-name-before.png` and `-after.png`.

Traps, all seen in real runs:
- A test that sends changes the data for the next one. Start the stub again before each pair, or the before and the after show different rows.
- A second `scan` replaces the numbers of the first. Give it another `--out` when you want 3G before and after.
- A scan of eight widths and 3G takes about a minute for each address. For extra states use fewer widths.
- A full-page capture draws fixed and sticky bars in the middle of a long page. That is the capture, not a defect.
- A full-page screenshot (`fullPage: true`) of a page taller than the viewport is taken
  with touch on, but after it Chromium stops matching `(pointer: coarse)` and
  `(hover: none)` on that page: every later measurement or capture shows the mouse
  layout (smaller inputs and buttons). Measure first and capture last, or switch touch
  back on with a CDP session: `Emulation.setTouchEmulationEnabled { enabled: true,
  maxTouchPoints: 1 }`.
- Requests answered in the browser (a mock layer, a service worker) do not go through
  the throttled network, so a pending state never shows. Give the mock a delay for the
  test, and say so in the summary.

A build that renders nothing until its scripts run (a client-only gate, a mock loader)
shows a blank page on 3G that the real build may not have, and the other way round:
check what the prerendered HTML of the real build contains before reading a filmstrip.

`fixes.json` in the `--out` folder, one entry per fix:

```json
[
  {
    "id": 3,
    "screen": "Account",
    "condition": "320 px, touch",
    "problem": "The plan row is 348 px wide and the page scrolls sideways.",
    "fix": "The date wraps under the plan name below 360 px.",
    "files": ["apps/app/features/account/PlanRow.tsx"]
  }
]
```

## What the scan checks

| Check | Meaning | Condition |
| --- | --- | --- |
| `overflow-x` | the document or an element is wider than the viewport | every width, and `--sweep` |
| `tap-target` | a control smaller than 44 x 44 px (links inside a sentence are exempt) | touch |
| `hover-only` | a control that a `:hover` rule shows and touch cannot see | touch |
| `covered-end` | a fixed bar covers the end of the page after scrolling down | touch |
| `raw-value` | `null`, `undefined`, `NaN`, `Invalid Date` or a floating point tail as text | every width |
| `input-zoom` | a field with text under 16 px | touch |
| `text-cut` | text hidden by `overflow` with no ellipsis, or a placeholder longer than its field | every width |
| `image-broken` | an image that did not load | every width |
| `fixed-bars` | fixed and sticky bars cover more than 35 % of a phone screen | under 768 px |
| `console-error`, `request-failed` | errors and failed or 4xx/5xx requests | every width |
| `layout-shift` | CLS above 0.1 while loading | 3G |
| `slow-paint` | LCP above 4 s | 3G |

Validate a new setup with a positive control: add a 600 px wide block and a 30 px
button to a page, confirm the scan reports `overflow-x` and `tap-target`, remove them.

## Summary format

Send this at the end (`summary.md` has the table and the 3G numbers; add the rest). When the
person names a file, such as `report.md`, write it there and correct the image paths:

1. **What was tested**: screens and states, the build served, widths, touch, network preset.
2. **Fixes**: the table, one row per fix, with both screenshots.

   | # | Screen | Condition | Problem | Fix | Files | Screenshots |
   | --- | --- | --- | --- | --- | --- | --- |
   | 3 | Account | 320 px, touch | plan row 348 px, page scrolls sideways | date wraps under the name below 360 px | `PlanRow.tsx` | before · after |

3. **3G numbers** per screen, before and after when a fix changed them: load, LCP, CLS, kilobytes.
4. **Left open**: what was found and not fixed, and why (product decision, out of scope, needs a real device).
5. **Not covered**: this is Chromium emulation. It is not Safari, not a real finger,
   not a real radio. Name what still needs a real phone (safe areas, the on-screen
   keyboard, momentum scroll, iOS input zoom, PWA status bar).

Never report a fix without its pair, never reuse one screenshot for two fixes, and
never call a screen tested from a single width.
