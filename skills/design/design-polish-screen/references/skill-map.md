# Which skill for which step

This skill is complete on its own. Load another one from the same collection (`npx skills add junowoz/skills --skill <name>`) when a step needs more depth. If it is not installed, use the step's own defaults and say so in the report.

| Step | Load when | Skill |
|---|---|---|
| 1 Job | The product needs a direction, not only a polish | `design-set-direction` |
| 2 Frame and grid | Alignment needs a pixel audit | `design-fix-layout` |
| 3, 5 Type and colour | Fonts, scale, ramps, tokens or dark mode are in question | `design-set-type-and-color` |
| 5, 6 Contrast and controls | Keyboard, focus, forms or screen readers | `design-make-accessible` |
| 7 Data | Tables, long lists, charts or a canvas | `design-build-data-view` |
| 8 Words | Labels, errors, empty states, formats | `writing-write-interface-copy` |
| 9 Motion | An animation is designed or reviewed | `motion-animate-ui` |
| 10, 11 Phone and worst case | Widths, touch, slow network, real data | `design-test-screen` |

- Load one at a time and only for the open question. Loading everything fills the context and blurs the priorities.
- When two sources give different numbers: the project wins, then this skill, then the other one. Write the choice down.
