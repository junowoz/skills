# Grid theory: Müller-Brockmann and screen defaults

Sources: notes on Josef Müller-Brockmann, *Grid Systems in Graphic Design* (page
numbers are the printed page) and a set of screen defaults derived from them. The book is about print; the screen
translations below are derivations, not the book's own statements.

## Contents
1. Why a grid
2. Fields, gaps and vertical rhythm
3. Columns and measure
4. Type and leading
5. Margins and proportion
6. Pictures, tints and white space
7. Consistency across a family
8. Screen defaults (numbers)
9. From the book to screens
10. Defaults when the sources disagree

## 1. Why a grid
- Order builds trust and speeds reading and memory; fewer sizes and formats make a design calm (pp. 10–13).
- Each job gets its own grid, built by one repeatable method; there is no universal grid (pp. 11, 15, 50).
- The grid is an instrument, not a guarantee of quality (pp. 75–84).
- When a layout fails, restart from the column-count decision instead of nudging single elements (p. 60).

## 2. Fields, gaps and vertical rhythm
- A field is a whole number of text lines tall and one column wide. Every element takes whole fields (pp. 11, 15).
- Fields are separated by whole empty lines (1, 2 or more), never half lines; half lines make neighbouring columns drift (pp. 62, 66–68).
- With n fields of f lines and one-line gaps, the column depth is L = n·f + (n−1). So n must divide L+1; pick L so L+1 has useful divisors (pp. 62–66, 71).
- Field tops and bottoms sit on text lines; the column depth equals the stacked fields plus gaps (p. 62).
- A picture starts at the cap height of the first line of its field and ends at the descender of the last line (pp. 63, 69).
- Vertical gaps are larger than horizontal gutters when captions sit under pictures (p. 67).

## 3. Columns and measure
- Column count follows content: 1 for text only, 2 for text plus images, 3 for varied sizes, 4 for many images or data, 8/16 for dense statistics. Columns can be split or merged (pp. 56–61).
- About 7 words per line, 7–10 comfortable; wider columns need larger type (pp. 30–35, 57, 62).
- Narrow columns mean smaller type; titles and small captions may break the measure (pp. 35–36).
- Judge the grid at 1:1 with real text, not with rough sketches (pp. 53, 61) — the screen equivalent is measuring at real size, not looking at a scaled screenshot.

## 4. Type and leading
- Leading matters as much as line length: too tight doubles lines, too open isolates them (pp. 34–38).
- Working pairs: 7/8, 10/12, 20/24 (about 1.14–1.2) (pp. 36–37, 65).
- With several sizes, line pitches share a common multiple: a title pitch is a whole number of body pitches; captions divide the body pitch (pp. 59–64, 70).
- One family for unity; never two near-identical faces. Hierarchy comes first from weight, grey and white space; a title can be body size set apart by space (pp. 45–51).
- Sizes differ clearly; weights differ clearly in grey value (p. 49).

## 5. Margins and proportion
- Margins are part of the composition and unequal: the bottom is larger than the top; equal margins read as indecisive (pp. 39–45). Example ratios: outer 1, head 1.5, inner 2, tail 3; golden canon 2:3:4:5 (pp. 45, 55–56).
- Large type needs wider margins; type never looks close to the edge (p. 37).
- The type block sits slightly high so it does not look like it falls out (pp. 44–45).
- Proportion systems (tatami 1:2) come from human-scale modules; they are a cultural constant, not a formula (pp. 169–172).

## 6. Pictures, tints and white space
- Every element belongs to a field; images are cropped to the field, never the field to the image (pp. 59–60, 98).
- Text on a tint never touches the tint edge: indent it or extend the tint (pp. 101–103). On screens: content inside a card or pill always has an inset.
- White space is planned in whole lines or grid units; it is a design element, not leftovers (pp. 72, 76, 80).
- Too many picture sizes make a page restless; use one size set (pp. 75, 91–93).
- Named anti-patterns: floating images, centred titles that ignore the grid, folios drifting off the page, half-line gaps, many size families, equal margins, tint flush with text, ornament instead of order (pp. 45, 48, 80, 98, 102, 152).

## 7. Consistency across a family
- Book checklist (p. 138): same title size and position; same subtitle spacing; same caption relation; same text and picture grids on every page; illustrations in field sizes; one photo approach; one drawing style; one chart form; same colours for the same content types; same leading per size; only whole empty lines.
- Equal, prefabricated units make a system practical; only the content changes. Everything whose size matters fits the module (pp. 145–146). On screens: one height per control row, one radius set, one spacing scale across all screens.

## 8. Screen defaults (numbers)
- Base unit 8 px. Spacing tokens 0, 8, 16, 24, 32, 40, 48, 64, 80, 96, 128.
- Type: at most 2 families per project, 3 sizes and 3 weights per piece; weights 400/500/600/700; adjacent size ratio ≥ 1.25 (UI); line heights are multiples of 8.
- UI scale (size/line height): 12/16, 16/24, 20/24, 24/32, 32/40, 40/48. Minimum UI size 12 px, body 14 px.
- Running text 7–10 words per line; headlines 2–5 words.
- Fields: L = n·f + (n−1)·g with g = 1 empty row; 1 row between fields, 2 rows between groups, no half rows.
- Screen formats: phone 390 × 844, side margins 24, 4 columns, gutter 16; tablet 768 × 1024, margins 32, 8 columns, gutter 24; desktop 1440 × 900, margins 64, 12 columns, gutter 24; body line height 24.
- Component card: width 352 (264/352/440/528), height a multiple of 8, radius 24, inset 24, 4 columns, gutter 16.
- Style: one accent colour per piece; neutral greys carry hierarchy; no heavy shadows; skeleton lines instead of filler text.
- Checks: sizes, padding, gaps and positions are multiples of 8; ≤ 2 families, ≤ 3 sizes, ≤ 3 weights; heading line height a whole multiple of body line height; content stays inside the inset (only full-bleed images cross); gaps are whole rows.

## 9. From the book to screens
- Type area → content frame inside the viewport and safe areas.
- Column and gutter → CSS grid track and gap; merged fields → spans of k·w + (k−1)·gutter.
- Text line → body line height as the row unit; component height → a whole number of rows.
- Field-sized elements → cards, media and table rows span whole fields; image height in whole rows (`object-fit` with the aspect locked to the span).
- Responsive → 4 / 8 / 12 columns with gutters 16 / 24 / 24. Sub-grids nest.
- Forms and inputs are not covered directly by the notes; treat each field as a grid field and each control row as a text line of the row height.

## 10. Defaults when the sources disagree
The sources contradict each other in a few places. These are the decisions this
skill uses, so no case is left open. A project's own tokens or design-system
doc always win over them.

| Topic | Conflict in the sources | Decision |
| --- | --- | --- |
| Outer format sizes | The 8 px check vs format heights like 844, 900, 1350 | The 8 px rule applies to what you build (spacing, component sizes, positions inside the frame). Device and viewport sizes are given; do not round them. |
| Type size ratio | ≥ 1.5 (social) vs a 40→32 step (1.25) | UI: ≥ 1.25 between adjacent sizes. Large display/marketing type: ≥ 1.5. |
| Line length | 7–10 words vs 45–75 characters | Same range in two units. Use 45–75 characters for body text; 7–10 words is the quick check. |
| Margins | Some notes give 72/75/96/150 for a post | Use the spacing scale (24 / 32 / 64 for phone / tablet / desktop) unless the format has its own rule. |
| Equal vs unequal margins | Book prefers a larger tail; UI uses equal side gutters | Side gutters equal (screens scroll); bottom padding of a page or sheet larger than the top (the book's tail), e.g. top 32, bottom 64. |
| Page citations | Printed page vs PDF page | Quote ideas, not page numbers, unless verified. |
