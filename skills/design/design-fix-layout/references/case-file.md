# Case file: failures that only measuring caught

Real review failures from one B2B web portal (October 2026). Each one shipped after a
visual check of a scaled screenshot, and the owner caught it. The measurement in the
last column is what exposes it; use these as the pattern to look for.

| # | Where | What the owner saw | Rule | The measurement |
| --- | --- | --- | --- | --- |
| 1 | Top bar | Unit picker shorter than the "My operation / Example" tabs, icon buttons misaligned | 1 One row, one height | heights 32, 32, **40**, 32 — one component chose `--control-md` |
| 2 | Top bar | "30 days of trial" floating as loose text | 2 Nothing floats | text 20 px tall in a 32 px row, no container |
| 3 | Top bar, phone | Unit picker squeezed to a sliver, caret overlapping the next control | 9 Fits on a phone | picker 29 px wide, `shrink` beat `aspect-square`; page 418 > 412 |
| 4 | Top bar | Header shifted when switching mode (trial pill disappeared) | 7 One place per action | CTA hidden in one mode: role check read the example role |
| 5 | Sidebar | Far too wide | 4 No gap without a reason | longest label ends at 141 px in a 239 px column |
| 6 | Home | Blue "trial active until…" banner repeating the top bar | 8 Say it once | same fact in two places |
| 7 | Home | "Today" card stopped at 2/3 of the row | 4 No gap without a reason | `col-span-8` reserved for a neighbour that did not render |
| 8 | Plans | Cards and summary of different heights; empty band at the bottom of the cards | 3 Shared edges | card content ended at 580/560, summary at 625 |
| 9 | Plans | Both plans listed the same 8 items | 8 Say it once | identical rows in two cards; fixed with "Everything in X, plus" |
| 10 | Plans | "per Unit per month" and "billed month to month" | 8 Say it once | "month" three times in two lines |
| 11 | Plans, phone | Plans and the button did not fit on one screen | 9 Fits on a phone | lists ~200 px each; fixed with an accordion |
| 12 | Stepper | Step 3 sat in the middle of its third; labels left-aligned | 3 Shared edges | items `flex-1` with labels at `start-0` |
| 13 | Stepper | "Payment" touching the right edge | 5 Nothing touches or leaks | centred end label leaked 19 px |
| 14 | Stepper | Fix for 13 moved the first marker off the title edge | 3 Shared edges | marker at 48 px, title at 24 px — fix the label alignment, not the component margin |
| 15 | Company step | Form 485 px tall, summary 207 px | 3 Shared edges | bottoms 742 vs 464 |
| 16 | Company step | "Continue" accepted empty fields with no message | 10 State is visible | no error text rendered after pressing it with empty fields |
| 17 | Company step | Reason for the disabled button invisible | 10 State is visible | reason only in `title` |
| 18 | Company step | Summary repeating what Payment shows next | 8 Say it once | removed; fields went side by side to fill the row |
| 19 | Flow | "Back" loose under the links, in a different place per step | 7 One place per action | moved to the step title row, same top as the title |
| 20 | Flow header | X and title not on the content edge | 3 Shared edges | header full width, content in a 1080 container |
| 21 | Top bar, 808 px pane | Account button 2 px past the edge with the sidebar open | 9 Fits on a phone | right group 419 px, unshrinkable, in a 585 px bar; found only at the pane width, clean at 1280 and 390 |
| 22 | Eval page | Lone card spanning 8 of 12 columns | 4 No gap without a reason | 616 of 936 px (34% empty); the first audit version skipped single-child grids |
| 23 | Eval page | Trial text "aligned" by giving bare text line-height 40 | 2 Nothing floats | text 40 px in a 40 px row with no box; the first audit version only checked height |
| 24 | Upgrade dialog | Price label and values wrapping in a 272 px side column | 9 Fits | "Per site, per month" on 2 lines, prices on 2 lines; fixed by moving the price into a full-width band with one large number |

## Lessons
- Scaled screenshots hide 4–8 px errors. Measure at 1:1 with the audit.
- Audit at the real pane width too: several defects only showed between 1000 and 1100 px.
- When a fix for one rule breaks another (14), change the element that caused the first
  defect (label alignment), not the container.
- A component that picks its own size breaks every row it joins. Add a size variant to
  the shared component (`size="toolbar"`) instead of overriding one screen.
- Removing duplicated content (6, 9, 18) often fixes alignment and empty space at once.
