# Sound, haptics, reduced motion, accessibility, performance, testing

Shared policy for every recipe. Family's own essay mentions sound only for the trash drop, and haptics only in a caption about shaking digits (Family Values essay and a caption, as read 2026-12-21). It publishes no volumes, patterns or timings. Everything below is our policy.

## Sound policy

- Off by default. The product ships the hook, not the sound, until the owner decides.
- When on, it is the person's choice in settings, remembered, and easy to turn off. A mute control is always in reach where sound plays.
- Never plays on page load, on scroll, on hover, or on pickup. Plays only after a direct action (tap, drop, completion).
- Short (under 300 ms), quiet (start at 0.3 volume, tune), no loops.
- Browsers block audio before a user gesture. Create or resume the audio context inside the first tap handler.
- Every sound has a visual twin. A person who cannot hear loses nothing.
- Do not use sound for errors that need attention only by sound.
- WCAG 1.4.2: audio that plays automatically for more than 3 seconds needs a way to stop it. Our rule is stricter: no automatic audio.
- Licence of the sound file is recorded in the repository. No audio taken from Family clips.

Guard pattern (web):
```ts
let soundOn = false; // load from settings, default false
export function setSound(on: boolean) { soundOn = on; }
export function playTick(el: HTMLAudioElement) {
  if (!soundOn) return;
  el.volume = 0.3;
  el.currentTime = 0;
  void el.play();
}
```

## Haptic policy

- Native apps: yes, for three moments only: error, success, selection. One haptic per moment, not per frame, not per dot, not per digit.
- Web: do not rely on haptics. The Vibration API (`navigator.vibrate`) exists in Chromium on Android and is not available in Safari on iPhone at the time of writing (check current support before you plan around it). Feature detect and treat it as a bonus.
- Haptics respect the system setting. Never force them.
- A haptic is never the only signal of an error or a result. The visual twin (colour, text, shape) always exists.
- Haptics follow the system haptics setting, not the reduced motion setting. Do not switch haptics off because reduced motion is on.

| Moment | iOS (SwiftUI) | Android / RN (Expo) | Visual twin |
|---|---|---|---|
| Error | `.sensoryFeedback(.error, trigger:)` | `Haptics.notificationAsync(Error)` | shake, red, message |
| Success | `.sensoryFeedback(.success, trigger:)` | `Haptics.notificationAsync(Success)` | check, fill |
| Selection | `.sensoryFeedback(.selection, trigger:)` | `Haptics.selectionAsync()` | ring moves |
| Drop or complete | `.sensoryFeedback(.impact, trigger:)` | `Haptics.impactAsync(Medium)` | arrival, settle |

Check the exact API names against the version you ship: these change.

## Reduced motion

The rule: keep the state change, drop travel, scale, blur, shake and parallax. Replace with a 120 ms crossfade or an instant swap.

| Recipe | Reduced motion version |
|---|---|
| Number input | instant digits, colour change, no shake |
| Tray | fade, no height tween, no page scale |
| Button morph | instant label, colour crossfade |
| Card to stepper | crossfade between variants |
| Picker | colour crossfade, no splash, no squash |
| Trash | item fades in place |
| Chart scrub | scrub still follows input, range change crossfades |
| Spinner handoff | fade in the new place |
| Slide to claim | thumb follows input, no burst |
| QR | no wave, sliders still live |
| Tabs | crossfade |
| OTP | no shake, colour and text |

Direct manipulation (dragging, scrubbing) is input, not decoration. It stays.

How to read the setting:
- CSS: `@media (prefers-reduced-motion: reduce) { ... }`.
- Motion: `<MotionConfig reducedMotion="user">` at the root and `useReducedMotion()` for custom values.
- SwiftUI: `@Environment(\.accessibilityReduceMotion)`.
- React Native: `AccessibilityInfo.isReduceMotionEnabled()` and its change event, and Reanimated's `ReduceMotion` option.

Decorative loops stop off screen and in hidden tabs, and show one still frame under reduced motion. No pause or play button on decoration. (WCAG 2.2.2 asks for a way to pause moving content that starts automatically and lasts over 5 seconds, unless it is essential. A decorative loop that follows the rule above, still frame under reduced motion and stopping off screen, is our answer. For anything the person must read, give a real control.)

## Accessibility baseline

- Every gesture has a button or keyboard twin (WCAG 2.5.1 pointer gestures, 2.5.7 dragging movements).
- Focus order and focus return: after a tray, a delete, a step change, place focus on purpose.
- Live regions: polite for results, assertive only for errors. One announcement per change, debounced for typing.
- Names in text for every icon button. State in text, not only colour or motion.
- Touch targets 44 px or more. Contrast 4.5:1 for text, 3:1 for UI parts.
- Animated text keeps one accessible name (hide the letter nodes from readers).

## Performance baseline

- Transform and opacity. Size through layout animation. Blur only on small text, 4 px at most.
- Drive moving things from motion values, not React state per frame.
- Pointer move: `requestAnimationFrame`, no layout reads inside the loop.
- `will-change` only while moving.
- Cap list and grid sizes for animated items. Tune on a low end phone, not on the desk machine.
- Measure: Chrome DevTools Performance panel, look for long frames and layout in the trace. Aim for steady 60 fps on the phone you support at the low end, and 120 on ProMotion screens when the device can. These are goals, not guarantees.
- Hidden tab or off screen: stop loops (`IntersectionObserver`, `document.visibilityState`).

## Testing recipe (for every interaction)

1. Slow replay: browser DevTools animation speed at 25 percent, or record the screen and play at 0.25x. Nothing teleports, shared parts stay still, persistent parts never leave.
2. Reduced motion: turn the OS setting on, reload, run the flow.
3. Keyboard only, then screen reader (VoiceOver or NVDA): reach every action, hear every result once.
4. Touch emulation and a real phone: targets, drag, scroll conflict.
5. Resize 320 to 1920 px: no overflow, trays inset, digits fit.
6. Throttle CPU 4x and network to slow 3G: animation degrades without breaking state.
7. Sound and haptic: default off or optional, each with a twin.
8. Interrupt it: tap during the animation, navigate away, rotate. State must end consistent.
9. Run `node <this skill's folder>/scripts/check-motion.mjs <src folder or file>`.
10. Take a before and after screenshot for each fix when the screen is used on phones.
