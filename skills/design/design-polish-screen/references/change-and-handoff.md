# Review a change, or build from a design

## Review a change to the interface

Judge what the change did, not the whole product.

1. **Find the range**: from the point where the branch left the base, plus what is not committed. Leave out generated files and lockfiles. If nothing changed, say so and stop.
2. **Follow shared parts.** A button used in 30 places: open up to five different ones and say how many you did not open.
3. **Read the removed lines.** Losses hide there: an `aria-label`, a focus outline, a reduced-motion rule, an empty state.
4. **Compare with what it promised.** If the title says "add filters", look for the state with no results and the way to clear them.
5. **Sort by origin**, because the author can only answer for the first two.

| Kind | Means | Limit |
|---|---|---|
| New | The change caused it | all |
| Broken again | It worked before | all, first in the list |
| Old | It was there already | three at most, apart |

Each finding has the file and line, how to see it, and what a person would notice. A review does not edit. Look at the running screen before and after; a diff does not show how it looks.

- Bad: "Consider improving the spacing."
- Good: "New. `InvoiceRow.tsx:41`: at 390 px the amount wraps under the date. Before, it stayed on the line."

## Build from a design file

1. **Read the values from the file**, not from a picture of it: size, spacing, type, color, and the names of the variables.
2. **Match them to what the project has.** A component that exists is used. A value between two tokens goes to the nearest one.
3. **Ask when the rounding shows**: more than 2 px, or another color step. Ask once, with all cases together.
4. **Build what is drawn.** Do not invent a feature. List missing states (loading, error, empty, long text, phone) and suggest them; do not hide that they were missing.
5. **Compare at the size of the frame**, one over the other.

| Part | Design | Built | |
|---|---|---|---|
| Card padding | 20 | 20 | Same |
| Title | 17/24 | 16/24, `text-base` | Rounded |
| Filter button | opens a menu | not connected | Open |
| Empty list | not drawn | suggested | Decide |
