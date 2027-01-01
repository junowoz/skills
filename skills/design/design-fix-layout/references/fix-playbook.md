# Fix playbook: defect → fix

Each audit issue has a standard fix. Apply the earliest one that works, at the
lowest level that owns the problem: token first, then shared component, then
the screen. Re-run the audit after each fix.

## Rule 1 — one row, one height
| Symptom | Fix |
| --- | --- |
| One control taller than its neighbours (40 vs 32) | Give the shared component a size variant that matches the row token (`size="toolbar"`, `h-(--control-sm)`); do not override height on one screen |
| Composite group (segmented control, text + button pill) taller or shorter on the outside | Outer height = row token; inner items = row token minus the inner padding |
| Heights match but tops differ | Parent `align-items: center` and no stray margin-top; check `line-height` on inline-block children |
| Phone row: controls 40, row needs 44 | Raise the row token at the phone breakpoint, not each control |

## Rule 2 — nothing floats
| Symptom | Fix |
| --- | --- |
| Loose text between controls | Put it in the same container as the control it explains (pill with the button), at the row height |
| Text padded to row height with `line-height` | Same fix; padding is not a container |
| Text too long for the row | Shorten it (say it once), truncate with the full text in an accessible name, or move it out of the row |

## Rule 3 — shared edges
| Symptom | Fix |
| --- | --- |
| Side-by-side blocks end at different bottoms | Grid with `align-items: stretch`, or `self-stretch` on the shorter block; push its footer with `margin-top: auto` |
| Last lines inside sibling cards end at different heights | CSS subgrid for the card rows, or a last `1fr` row |
| First element not on the title edge | Remove the inner inset that shifts it; align labels instead of adding margin to the whole component |
| Right action not on the content edge | Negative margin equal to the button's own padding (`-me-2.5` for a ghost button) |

## Rule 4 — no gap without a reason
| Symptom | Fix |
| --- | --- |
| Single block spanning part of a row (8 of 12) | Span the full row, or move a related block beside it, or split its content into inner columns |
| Sidebar or column more than half empty | Size from the longest label plus inset (`max-content` or a token), not a round number |
| Summary or card that repeats another step | Remove it; let the remaining content fill the row (two field columns) |

## Rule 5 — nothing touches or leaks
| Symptom | Fix |
| --- | --- |
| End label past the edge under an edge marker | First label aligns start, last aligns end, middle labels centre |
| Text flush with a tinted box | Inner padding of one spacing step |
| Child wider than parent in flex/grid | `min-width: 0` on the flex child, `minmax(0, 1fr)` on the track |

## Rule 6 — whole units
| Symptom | Fix |
| --- | --- |
| 13, 18, 22 px gaps | Snap to the spacing scale (4/8 base); gap between groups ≥ 2 × gap inside |
| Mixed radii on nested boxes | Inner radius = outer radius − padding |

## Rule 7 — one place per action
| Symptom | Fix |
| --- | --- |
| Two back actions, or Back in a different spot per step | Keep one; put it on the step title row, same top as the title |
| Primary action sometimes left, sometimes right | Fix it in the shared footer / action bar component |

## Rule 8 — say it once
| Symptom | Fix |
| --- | --- |
| Same fact in a banner and in the header | Keep the one closest to where the person acts |
| Two plan cards listing the same items | "Everything in X, plus:" and only the differences |
| Unit repeated ("per month", "monthly", "/mo") | State the unit once in the label |

## Rule 9 — fits on a phone
| Symptom | Fix |
| --- | --- |
| Horizontal scroll | Find the widest element in the audit's rule 5 list; let rows wrap, make labels icon-only at the row height, move secondary actions into a menu |
| Overflow only at an intermediate width (768–1100) | Change the breakpoint at which secondary items show (`lg` instead of `sm`); audit that width again |
| Long list pushes the primary button off screen | Accordion or "show more" for the list |
| Label/value pair wraps in a narrow column | Give the pair the full row (stack label over value, or move the block to a full-width band); show one main number large instead of several small pairs |

## Rule 10 — state is visible
| Symptom | Fix |
| --- | --- |
| Submit greyed out with no reason | Keep it enabled; on press, show the error beside each field and focus the first one |
| Submit can be pressed twice | Disable it only while the request runs, and change the label ("Saving") |
| Recommended option looks like the others | Use the system's accent surface consistently wherever that option appears |

## Rule 11 — nothing moves by itself

The fix for each thing that arrives late is in `layout-shift.md`.
