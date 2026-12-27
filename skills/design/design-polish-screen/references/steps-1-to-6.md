# Steps 1 to 6: from the job to controls

Numbers are defaults. The project's own tokens win. Each step ends with "done when" and one before and after.

## 1. Job of the screen

Write four lines before touching anything:

- **Who and when.** One person, one moment (for example "owner, Monday morning, checking what needs them").
- **The job.** One sentence: what they decide or do here.
- **Priority list.** What is seen first, second, third. Three items at most. Everything else is secondary and may fold away.
- **States.** Empty, loading, partial, full, error, no permission. A screen with only the "full" state is not designed yet.

Count the primary actions. There is one. If there are two, one of them is a secondary action in disguise. More than 3 secondary actions go behind a menu.

Done when: the four lines exist, and each element on the screen traces to the job or is removed.

Before: a settings page that opens with a banner, three cards of equal weight and a button in each corner.
After: the page opens on the one thing people change most, the other groups follow in priority order, one primary button, the rarely used settings folded under "More".

## 2. Frame and grid

- Base unit 8 px. Scale in the table in SKILL.md. Every width, gap, offset and line height lands on it, except hairlines (1 to 2 px) and small optical fixes (4 px).
- Columns: 4 on phone, 8 on tablet, 12 on desktop. Gutter 16 on phone, 24 above.
- Margins: 16 to 24 phone, 32 tablet, 48 to 64 desktop. Reading text caps at about 640 to 720 px wide. Data pages may use the full width.
- One container level: a column, a card or a table, not all three nested.
- Shared edges: pick the left edge, the right edge and a small set of column lines, and put icons, text and controls on them. Row heights repeat (32 or 40 for dense lists, 48 for touch lists).
- Type fixes the rows: the body line height (24) is the vertical rhythm. Blocks start on multiples of it.

Done when: measured at 1280, the pane width and 390, the same-height items in a row have the same height, and shared edges differ by 0 px.

Before: card widths 313, 327 and 340 px, left edges 17, 24 and 31 px.
After: three equal columns on the 12-column grid, left edges all at 24.

## 3. Hierarchy and type

- Make hierarchy with weight, grey, space and grouping before you add a size. At most 4 sizes and 3 weights on a screen. Two font families at most.
- Scale (size/line height in px): 12/16 meta, 14/24 interface, 16/24 reading and phone fields, 24/32 page title, 32/40 display; 40/48 and 48/56 only for marketing heads. A heading is never smaller than body text.
- Weights 400 and 600. Do not use 300 or lighter below 18 px.
- Greys: primary for what is acted on, secondary for supporting facts, faint for labels and empty values. Pick by importance.
- Line height is unitless in CSS, or a multiple of 8 in px when the project works on a pixel grid. Wrapped text of 3 or more lines needs 1.4 or more.
- Measure: 45 to 75 characters. Interface text aligns to the start edge, never justified.
- Numbers that change or sit in columns use tabular figures (`font-variant-numeric: tabular-nums`).
- Large headings may take slight negative tracking (about -0.01em to -0.02em). If the project keeps uppercase small labels, give them slight positive tracking (about 0.05em); in a new design, use sentence case.
- Never below 12 px. Use rem for sizes that should follow the reader's browser setting, unless the project fixes px.

Done when: squinting at the screen (or blurring a screenshot) shows the priority list in order, and the checker reports no off-scale size or weight.

Before: titles at 17, 19 and 22 px, bold 700 everywhere, three near-identical greys.
After: title 24/32 at 600, body 14/24 at 400, supporting text in the secondary grey.

## 4. Spacing and surfaces

- Group by space first, by a background second, by a line last. Gap between groups is at least 2 times the gap inside one (8 inside, 24 between).
- Section gaps 32 to 48. Page head to content 32. Card padding 16 (dense or phone) or 24.
- Radius: 8 controls, 16 cards, 24 dialogs. Nested surfaces with an even inset: outer radius = inner radius + padding (a 16 radius child with 8 px around it sits in a 24 radius card). Past 24 px of padding, treat the layers as separate.
- One cue per element: a fill step or a ring, not both. Cards rest on a light edge or a soft shadow, not a heavy one. Floating layers (menus, dialogs, popovers) carry one shadow token each.
- At most 3 shadow tokens and 3 radius tokens in the product. Everything comes from tokens, never literals.
- Optical fixes are allowed and written down (for example a 1 px nudge on a caret). They are the only off-scale numbers.
- Do not let controls look like text, and do not let text look like controls: give each control a shape, a fill, an underline or a fixed place (a toolbar).

Done when: every gap is on the scale, no panel sits inside a panel inside a card, and the checker reports no spacing, radius or shadow literal.

Before: `padding: 13px 20px; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,.2)`.
After: `padding: var(--s2) var(--s3); border-radius: var(--r1); box-shadow: var(--shadow-raise)`.

## 5. Colour and contrast

- One neutral ramp, one accent ramp, and only the status colours the product shows. Colour means state (a status, a late date, a destructive action), not decoration.
- One colour, one meaning, across the whole product.
- Contrast, measured on the background the text really sits on, in each theme (`node scripts/measure.mjs contrast <fg> <bg>`). Source is WCAG 2.2; the first two bullets are confirmed at source, the third is reported:
  - normal text 4.5:1;
  - large text (18 pt or more, or 14 pt bold or more, about 24 px or 18.66 px bold) 3:1;
  - boundaries of controls, focus rings and meaningful icons 3:1 against neighbours (WCAG 1.4.11, reported, not re-fetched).
- Text over alpha colours, gradients or images: measure the rendered result, or use a solid token.
- Never colour alone: pair it with an icon, a label or a shape.
- Raw colour values live only in token files and the theme blocks. Components use semantic tokens named by role (`--text-secondary`, `--surface-sunken`), not by hue.
- Dark mode is its own set of tokens, measured again. Do not invert the light ramp.
- Fill one action per view with the accent. Peers stay neutral.

Done when: every text and boundary pair is measured in light and dark, the failing ones are listed with value and threshold, and the checker reports no colour literal outside tokens.

Before: `color: #9aa0a6` on `#ffffff` (2.64:1, computed with the WCAG luminance formula) for helper text.
After: secondary token that measures 4.5:1 or more in both themes.

## 6. Controls and states

- Use the platform element first (`button`, `a`, `select`, `input`). Use the project's shared components, not a new local copy. A pattern needed twice becomes shared first.
- Every control has the states that apply: default, hover (only on `(hover: hover)` pointers), focus-visible, pressed, disabled, loading, error, selected. Each is visible without colour alone.
- Focus ring: visible on every keyboard-reachable control, 2 px, offset 2 px, 3:1 contrast. Never remove an outline without a replacement.
- Hit area: 44 px on phone, 32 px on desktop, never below 24 by 24 px, with at least 8 px between targets. A small glyph may sit in a larger hit area.
- Heights repeat: 32 (compact), 40 (default), 44 to 48 (touch).
- Every control has a name: a visible label, or `aria-label` for icon-only buttons (the action, "Delete project", not "Trash icon"). Inputs have a real label; placeholder text is an example, not a label.
- Keyboard: every path reachable, Tab order follows reading order, Escape closes only the top layer, focus returns to the trigger.
- Actions that reach another person (send a reminder, an invite, a payment): they cannot be taken back once sent. Hold the send for a few seconds with Undo, or confirm in place with the name ("Send to Oficina Prado?"). The confirmation stays until the person answers, presses Escape or moves on, never on a timer. After it, the control says what happened ("Reminder sent") and a second press sends nothing.
- A message that appears never pushes the control under the finger. Put it in the place of the control, or below.
- Destructive actions: prefer undo ("Archived. Undo") for reversible and frequent actions. Confirm in place for irreversible ones, naming the action and the object. No browser `confirm`, `alert` or `prompt`.
- Press feedback: a scale of about 0.97 over 150 ms or less on pressable controls; disabled controls do not scale.

Done when: each control was tried with hover, keyboard, press and disabled, and the checker reports no raw control, no missing label, no removed focus outline, no clickable `div` or `span` and no native dialog.

Before: `<div onClick>` styled like a button, outline removed, 28 px tall on phone.
After: `<Button>` from the shared module, 2 px focus ring, 44 px tall on phone, `aria-label` on the icon-only variant.
