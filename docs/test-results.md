# Test results

What happened when the same request was done with and without each skill. Method: [testing.md](testing.md).

**Read these with care.** 2026-12-27, one run on each side, by fresh agents. The "with" agent was told where the skill was, so these runs say nothing about whether a `description` triggers. The facts were measured with one script on both sides, or read by hand for text. The requests are in each skill's `evals/` folder.

## Compared, fixed and run again

| Skill | Without | With, before the fix | What was fixed | With, after the fix |
|---|---|---|---|---|
| `design-test-screen` | Found that a blind tap on a phone sent a refund, and added a confirmation | **Worse than no skill.** Made Refund easy to reach and left it at one tap | A fix that makes a costly action easier to reach also makes it safe. Blind tap and double tap are now steps | Blind tap sends nothing. A double tap on the confirmation sends one refund |
| `design-polish-screen` | Met every measured fact | Best order of content, but turned a static page into one drawn by a script | Keep how the page is built. Keep the brand's hue | Static page kept, overdue invoices first, no low contrast, no overflow |
| `motion-animate-ui` | The command menu settled 85 ms after the shortcut | Menu there at once, focus restored | Clearer keyboard rule, code for moving rows, checker reads multi-line transitions | Menu there at once, everything else passes |

## Compared, then fixed, not run again

| Skill | Result | Where the difference was |
|---|---|---|
| `writing-write-interface-copy` | Better with | "Email me receipts" in place of a negative switch, with the stored value turned around |
| `design-make-accessible` | Better with | Marks every wrong field, not only the first |
| `design-set-type-and-color` | Better with | Amounts align to the right. Both sides passed contrast |
| `design-build-data-view` | Better with | The sort survives a reload |
| `code-speed-up-ci` | Better with | Estimated 6 to 7 minutes against 10.5. Nobody ran the pipeline |
| `product-design-paywall` | Slightly better with | Counts a test per install and not per viewer |
| `design-set-direction` | Slightly better with | Says what waits, and compares versions |
| `agents-learn-corrections` | Near tie | More examples, but it guessed some reasons |
| `code-prepare-launch` | Near tie | Both fixed the same faults. More tests with the skill |
| `writing-remove-ai-tone` | Tie | |
| `agents-write-instructions` | Tie | |
| `code-improve-codebase` | Tie | |

A tie means that the case was too easy or that the skill adds little. Try a harder case before you add rules to these three.

## Scripts run, skill not compared

| Skill | What was run |
|---|---|
| `video-edit-recording` | The whole kit, from a generated clip to the final video and cover. Not on a real person |
| `video-animate-explainer` | Install, narration and a draft render of the template scene |
| `agents-close-session` | The transcript reader, on one short Claude Code session. Codex and Gemini not tried |
| `code-ship-change` | The workflow parses, and its file rules answer. No agents were started |
| `design-fix-layout` | The audit runs. An earlier comparison is in [testing.md](testing.md) |
| `mobile-launch-app`, `app-store-set-up-account` | Three official pages read again. One date was not on Apple's page and is now marked |

`agents-work-alone` has no script and was not tested.
