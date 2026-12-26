# SwiftUI and React Native notes

These notes help you carry a recipe to a phone app. The recipe files hold the per-recipe building blocks. This file holds what they share. API names change between versions: check the docs for the version you ship. Spring numbers in this skill are stiffness and damping for Motion. SwiftUI and Reanimated use other parameters, so match by feel at 0.25x, not by converting numbers.

## Spring mapping (by feel)

| Recipe default | SwiftUI | React Native (Reanimated) |
|---|---|---|
| Sheet, morph (spring 300/30) | `.snappy` or `.spring(response: 0.4, dampingFraction: 0.85)` | `withSpring(v, { stiffness: 300, damping: 30 })` (same physics terms) |
| Small control (400/28) | `.snappy(duration: 0.3)` | `withSpring(v, { stiffness: 400, damping: 28 })` |
| Playful release (400/14) | `.bouncy` or `.spring(response: 0.3, dampingFraction: 0.45)` | `withSpring(v, { stiffness: 400, damping: 14 })` |
| Crossfade | `.easeInOut(duration: 0.15)` | `withTiming(v, { duration: 150 })` |

SwiftUI `response` is about the period of the spring and `dampingFraction` 1 is no overshoot. These are starting points to tune.

## Per recipe

The SwiftUI and React Native building blocks for each recipe are in the last section of that recipe's own file. They are kept there only, so they cannot drift from a second copy. This table keeps only the minimum OS for the SwiftUI APIs the files name.

| API named in the files | Minimum iOS |
|---|---|
| `.presentationDetents`, `contentTransition(.numericText())` | 16 |
| `.snappy`, `.bouncy`, `.sensoryFeedback`, `.symbolEffect`, `chartXSelection` | 17 |
| `matchedTransitionSource`, `navigationTransition(.zoom)` | 18 |

Status: recalled from Apple's documentation, not re-checked in this pass. Check the availability badge on each API page for the version you ship, and add `if #available` or a fallback.

## Habits on a phone

- Gestures: use the platform's drag recognisers and let the system own edge swipes (back, home). Do not draw a custom gesture that fights them.
- Safe areas: trays and bottom buttons respect the bottom inset.
- Haptics: see `feedback-policy.md`. Respect the system setting.
- Text size: layouts survive the largest Dynamic Type or font scale. Digits shrink by steps, never clip.
- VoiceOver and TalkBack: every gesture has an accessibility action. Test with the screen reader on a device.
- Reduced motion: read the system setting and branch as in `feedback-policy.md`.
- Performance: run animations on the UI thread (Reanimated worklets, SwiftUI). Test on the oldest device you support, in release mode.
