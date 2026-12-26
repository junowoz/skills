# Interface tells

Forty-two patterns that make an interface read as generated. Rows 1 to 10 are the ones reviews miss most, so check them first. The last column names the skill with more depth; "this skill" means the steps here cover it.

The question for every row: what decision is this element standing in for? A tell is the reflex use of an element. The same element used on purpose, for a real reason, is fine.

## Gaps first

| # | Tell | Looks like | Fix | More depth in |
| --- | --- | --- | --- | --- |
| 1 | Dead states | Only the happy path exists: no loading, empty, error, disabled or success view | Render loading, empty (with the first action), error with retry, disabled while pending, success, offline and partial failure, in the product's own words | `design-test-screen` |
| 2 | Spinner on every action | A save or a tick blocks the screen behind a spinner | Update at once and roll back with an inline error and retry. Queue uploads. Stay pessimistic for payments, irreversible deletes and anything another person acts on | this skill |
| 3 | Spinner flash | A spinner flickers for 80 ms on a fast request | Show it only after 150 to 300 ms, so fast requests show nothing | `motion-animate-ui` |
| 4 | Hover-only affordance | Actions that appear only on row hover; hover styles that stick after a tap | Hover under `@media (hover: hover) and (pointer: fine)`. Show the action, or put it in a menu, on touch | `design-test-screen` |
| 5 | Small targets and zooming inputs | 28 px icon buttons; inputs at 14 px that make iOS zoom | Targets at least 44 by 44 points (24 px is the WCAG floor). Inputs 16 px or larger | `design-make-accessible` |
| 6 | Toasts for everything | A toast for "Copied", "Saved", and for a form error | Confirm next to the trigger. Toast only for results away from the trigger or background jobs. Sonner in React | `writing-write-interface-copy` |
| 7 | Slow motion | 400 to 600 ms transitions on menus and buttons | UI motion under 300 ms; direct responses to input under about 200 ms; exits shorter than entrances | `motion-animate-ui` |
| 8 | Scale from nothing | A dialog growing from `scale(0)`; a button shrinking to 0.8 | Popovers and dialogs from about 0.9 to 0.95 with a fade; press to about 0.96 to 0.97 | `motion-animate-ui` |
| 9 | Invented proof and placeholder data | Testimonials from people who do not exist, `Acme` logos, star rows, `10,000+ teams`, avatar stacks, `lorem ipsum` | Real, sourced content, or leave the slot out. Always HIGH severity | this skill |
| 10 | Steps the system could skip | A confirm dialog for a reversible action; a field the app already knows | Remove the step. Prefer undo to confirm | `writing-write-interface-copy` |

## Colour, surface and type

| # | Tell | Looks like | Fix | More depth in |
| --- | --- | --- | --- | --- |
| 11 | Default purple, indigo or violet gradients; neon on dark | `from-indigo-500 to-purple-600` on the hero | A palette taken from the product, its users and where they work (bright sun means high contrast) | `design-set-type-and-color` |
| 12 | Gradient text | A headline with `bg-clip-text` | Solid colour. Size and weight give emphasis | this skill |
| 13 | Decorative blobs and glows | Blurred shapes, spotlight glow, dot grids, a glow under the button | A plain surface, or a real photo of the product in use | this skill |
| 14 | Glass as the default surface | `backdrop-blur` on every card | Blur only where UI really sits over content | this skill |
| 15 | Default type | One library-default family at every size; the unmade type choice | Choose the family on purpose; one or two faces and an explicit scale | `design-set-type-and-color` |
| 16 | One word in another colour or italic | `Proof your clients *trust*` | Remove the gimmick | this skill |
| 17 | One radius everywhere | Every element `rounded-2xl` or a pill | A radius scale tied to size; nested radii concentric | this skill |
| 18 | The same soft shadow on everything | Identical grey shadow on cards, buttons and inputs | Shadows only for real elevation, layered | this skill |
| 19 | Untouched component-library look | Zinc grey, thin borders everywhere, the library's default font | Make the deferred choices: palette, type, radius, density. The library is a base | this skill |
| 20 | Swapping one house style for another | Cream, serif and terracotta; or near-black with an acid accent | Choose from the brief, then compare against the common clusters | this skill |

## Layout and components

| # | Tell | Looks like | Fix | More depth in |
| --- | --- | --- | --- | --- |
| 21 | The assembled hero | Centred headline, sparkle pill, two buttons, three icon cards | Build from the product's real argument and show the real product. File one finding when three or more pieces co-occur | this skill |
| 22 | Equal icon cards; cards inside cards | Six identical boxes of icon, heading and line | Group with space and type; weight by importance | `design-fix-layout` |
| 23 | Theme icons | Zap, shield and sparkles; sparkles to mean "AI" | An icon that names the function, or none | this skill |
| 24 | Emoji as icons or bullets | A rocket before each feature | One icon set at one stroke weight | this skill |
| 25 | Eyebrow labels | Small tracked capitals above every heading | Delete; the heading carries itself | this skill |
| 26 | Template chrome | `01 / 02 / 03` section numbers, an arrow on every button, dotted meta strings | Only where the content is a real sequence | this skill |
| 27 | Accent bar on one side | A coloured left border on every card | A status dot or label tied to a real state | this skill |
| 28 | Proof bands | Count-up stats, logo marquee, star rows | Only real, sourced numbers and logos you have permission to show | this skill |
| 29 | "Most popular" middle tier | A highlighted centre plan by default | Highlight only when the plans really differ that way | this skill |
| 30 | Equal-weight bento grid | Every tile the same size and emphasis | Size tiles by importance | `design-fix-layout` |
| 31 | Even airiness | Identical padding on every surface | Dense where people work, roomy where they decide | `design-fix-layout` |
| 32 | Stock-photo hero | A smiling team photo where the product should be | A real screenshot or photo from the field, or none | this skill |
| 33 | Charts that measure nothing | Rainbow donut, decorative sparkline, progress ring with no data | Monochrome steps with one signal colour, or delete | this skill |

## Motion

| # | Tell | Looks like | Fix | More depth in |
| --- | --- | --- | --- | --- |
| 34 | Motion everywhere | Fade-up on every section, lift on every card hover, `transition: all`, a pulsing "live" dot | Static by default; one moment with a purpose; name the properties; pulse only for a real live state | `motion-animate-ui` |
| 35 | Animating frequent or keyboard actions | A menu that eases in when opened with a shortcut; a tab bar that slides | Instant. Anything used many times a day does not animate | `motion-animate-ui` |

## Further tells

| # | Tell | Looks like | Fix | More depth in |
| --- | --- | --- | --- | --- |
| 36 | Dark mode and colour hygiene | Pure black on pure white; raw colour classes or hex values instead of tokens; gradient borders | Tinted neutrals held in tokens; check contrast (4.5 to 1 for body text) | `design-set-type-and-color` |
| 37 | Type with no scale | More than six sizes; body under 16 px on a phone; lines over 75 characters | A fixed scale, 16 px minimum, 45 to 75 characters a line | `design-set-type-and-color` |
| 38 | Pill badges and AI labels | A "New", "Beta" or "AI-powered" pill above headings; a sparkle icon on every AI feature | Say what the feature does, not that it is AI. Badge only a real state | this skill |
| 39 | Borders and shadows together | A bordered card that also has a soft shadow | A border or a shadow; a flat surface where spacing already groups | this skill |
| 40 | Slogan blocks | "Seamless. Secure. Scalable." lists; three identical call-to-action buttons; an FAQ nobody asked for; "How it works" in exactly three steps when the product has two or five | Name the exact thing a person can do. One primary action per screen | this skill |
| 41 | Tiles and help with no decision behind them | A dashboard of tiles; helper text under every field; a tooltip on every icon | Show what the person came for first; help only where it is needed | `writing-write-interface-copy` |
| 42 | Ambient animation | Animated gradient backgrounds; counters that count up for no reason; stagger on scroll | Static by default; animate a state change only | `motion-animate-ui` |

## Search the code

A hit is a lead, not a finding. Read it in context. Run from the repository root (ripgrep):

```bash
X=(--glob '!**/*.test.*' --glob '!**/node_modules/**' --glob '!**/dist/**')
```

```bash
# Colour and surface
rg -n "${X[@]}" "bg-clip-text|background-clip:\s*text" .
rg -n "${X[@]}" "(from|via|to)-(purple|violet|indigo|fuchsia)-\d" .
rg -n "${X[@]}" "blur-(2xl|3xl)|backdrop-blur|backdrop-filter" .
rg -n "${X[@]}" "border-l-[2-9]|border-left:\s*[2-9]px" .

# Counts to report before and after (shadows, big radii, raw colours, scroll reveals)
rg -c "${X[@]}" "from-(purple|indigo|violet|blue)|shadow-(xl|2xl)|rounded-(2xl|3xl)" .
rg -c "${X[@]}" "(bg|text|border)-(red|blue|green|purple|indigo|violet|pink|slate|gray|zinc)-[0-9]{2,3}|#[0-9a-fA-F]{6}" .
rg -c "${X[@]}" "whileInView|data-aos|\binfinite\b" .

# Motion
rg -n "${X[@]}" "transition-all|transition:\s*all" .
rg -n "${X[@]}" "animate-(pulse|ping|bounce)|animation:.*infinite" .
rg -n "${X[@]}" "duration-(500|700|1000)|\b(4|5|6|7|8|9)\d\dms\b" .       # slower than 300 ms
rg -n "${X[@]}" "scale\(0\)|scale-0\b" .
rg -n "${X[@]}" "ease-in\b|cubic-bezier\(0\.4,\s*0,\s*1" .                # ease-in on UI

# Template chrome and icons
rg -n "${X[@]}" "uppercase.*tracking-|tracking-.*uppercase" .
rg -n "${X[@]}" "\b(Sparkles|Zap|Shield)(Icon)?\b" .

# Fake data and proof
rg -n -i "${X[@]}" "lorem ipsum|john doe|jane doe|acme (corp|inc)|trusted by|\d+k\+" .

# Touch, hover and inputs
rg -n "${X[@]}" "hover:" . | rg -v "@media \(hover"                        # then check the build sets hover media
rg -n "${X[@]}" "text-(xs|sm).*<input|<input.*text-(xs|sm)" .

# Toasts and states
rg -n "${X[@]}" "toast\(" .                                                # list every toast, then judge each
rg --files-without-match "${X[@]}" "isError|error" --glob '*-screen.tsx' .   # screens with no error branch
rg --files-without-match "${X[@]}" "isPending|isLoading" --glob '*-screen.tsx' .  # no pending branch
```

`--files-without-match` lists files with no match, which is how missing states show up (`-L` means follow symlinks in ripgrep). A screen may get its states from a shared wrapper, so open the file before you file a finding. In Tailwind v4, `hover:` already applies only on devices that hover; check the version before flagging.

## Four questions for every screenshot

1. Cover the logo. Could this screen belong to another product? If so, what is specific to this one, and why is it not the largest thing?
2. What is the one thing a person does here? Is it the most visible element?
3. Remove each decoration in your head. Which removal would anyone notice?
4. Is every number, quote and name real?

## Checklist

- [ ] Every screen renders loading, empty, error with retry, disabled while pending, success and offline.
- [ ] Frequent, low-risk actions are optimistic with rollback; payments and irreversible actions are not.
- [ ] Hover is guarded for pointer devices; nothing important lives only behind hover.
- [ ] Touch targets at least 44 points; inputs at least 16 px.
- [ ] Inline confirmation before any toast; no toast for form errors.
- [ ] Motion under 300 ms, nothing from `scale(0)`, no motion on keyboard or high-frequency actions, no `transition: all`.
- [ ] No invented testimonials, logos, ratings, counts or placeholder names.
- [ ] Each tell kept on purpose has a named reason.
- [ ] Counts written down before the fixes and again after, for each check.
- [ ] The four screenshot questions above answered for every screen at desktop and 375 px.
- [ ] Handed over to `design-fix-layout` for the pixel audit.
