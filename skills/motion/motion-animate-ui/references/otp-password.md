# OTP and password feedback

Source: clips of an OTP input animation (Design Spells, listed on familyui.com) and a password strength animation (60fps, Family account, listed on familyui.com). Captions only, no code read. Numbers are our proposals.

## Use when
- A short code is typed or pasted (4 to 8 digits) and each entry should feel acknowledged.
- A password field helps the person reach a good enough password (strength, rules met).

## Skip when
- Codes the system keyboard can autofill well, with one plain field. A single `autocomplete="one-time-code"` input is often the best answer. Add motion only on top of it.
- Password rules that you cannot explain. Show real rules, not a mood bar.

## A. OTP input

### Layout
- One real input (`inputmode="numeric"`, `autocomplete="one-time-code"`, `maxlength` the code length) made visible as N boxes. The boxes are drawn from the input value. This keeps paste, autofill and caret behaviour correct. Avoid N separate inputs unless you handle paste and backspace across them.
- The active box shows a caret or ring. Filled boxes show the digit.

### Motion (proposals)
| Part | Motion |
|---|---|
| Digit in | scale 0.8 to 1 with opacity, 150 ms, spring 400/28 |
| Digit out | fade 100 ms |
| Active ring | moves between boxes with a layout animation (`layoutId`), spring 400/28 |
| Wrong code | boxes shake horizontally (about 6 px, 3 swings, 250 ms), turn the error colour, then clear after 400 ms and focus returns to the first box |
| Right code | boxes fill with the success colour in a left to right stagger of 30 ms, then the screen moves on |

### Sound and haptic
None by default. Native: light tick per digit is too noisy, so use one error pulse on a wrong code and one success on a right code.

### Reduced motion
No shake, no stagger. Colour change and text ("Wrong code, try again").

### Accessibility
- One input with a visible label ("6 digit code") and `aria-describedby` for the hint. Boxes are `aria-hidden`.
- Error text in a live region (assertive is fine for an error), not only shake and colour.
- Allow paste. Strip spaces and dashes. Do not block autofill.
- Resend link has a visible countdown in text and is a button.
- Do not clear a right code before the next screen has focus.

## B. Password strength

### Layout
- A meter of 3 or 4 segments, or a bar, under the field, plus a text line ("Add a longer phrase"). Rules list (length, mix) as a checklist when your rules need it.
- Show strength from a real estimator (a library such as zxcvbn, check its licence) or from plain length rules. Say which.

### Motion (proposals)
Bar width or segment fill animates with a spring 300/30 as strength changes. Colour changes through tokens (error, warning, success), 200 ms. A rule row gets a check that scales in (scale 0.8 to 1, 150 ms). No bounce on a weak password: calm feedback.

### Sound and haptic
None.

### Reduced motion
Instant fill, colour and text change. Check marks appear without scale.

### Accessibility
- The strength is text ("Strength: good") in a polite live region, debounced 500 ms. Not only a colour bar.
- Show/hide password button with a text name and pressed state.
- Never block paste. Allow password managers (`autocomplete="new-password"`).
- Do not send the password to a service to check strength unless it is a privacy safe design (k-anonymity range checks) and the person knows.

### Performance
Estimators can be heavy. Load lazily and debounce 150 ms. Animate one transform (scaleX) for the bar.

## Code: OTP shake (React, Motion)
Variable names are placeholders: map them to the project tokens.
```tsx
import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";

export function Otp({ value, length = 6, error, onChange }: { value: string; length?: number; error: boolean; onChange: (v: string) => void }) {
  const reduce = useReducedMotion();
  const id = useId();
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">{length} digit code</label>
      <input
        id={id} value={value} inputMode="numeric" autoComplete="one-time-code" maxLength={length}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
        className="absolute inset-0 opacity-0"
      />
      <motion.div
        aria-hidden className="flex gap-2"
        animate={error && !reduce ? { x: [0, -6, 6, -6, 6, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.25 }}
      >
        {Array.from({ length }, (_, i) => (
          <div key={i} className="grid size-12 place-items-center rounded-xl border"
            style={{ borderColor: error ? "var(--color-error)" : "var(--color-border)" }}>
            {value[i] ?? ""}
          </div>
        ))}
      </motion.div>
      <p role="status" className="mt-2 text-sm">{error ? "Wrong code, try again." : ""}</p>
    </div>
  );
}
```
The keyframes make three left-right swings. The invisible input is on top of the boxes so a tap focuses it. Add a visible focus ring on the boxes from the input's `:focus-visible` state (use a sibling selector or state).

## SwiftUI and React Native
- SwiftUI: one hidden `TextField` with `.textContentType(.oneTimeCode)` and boxes drawn from the text; `.sensoryFeedback(.error, trigger:)`; strength with `ProgressView` or a shape and `.animation(.snappy, value:)`.
- React Native: one hidden `TextInput` with `textContentType="oneTimeCode"` and `autoComplete="sms-otp"`; Reanimated shake; `expo-haptics`.

## Test
1. Paste "123 456": fills six boxes. Autofill from SMS works on a real phone.
2. Backspace, arrows and caret behave like a normal field.
3. Wrong code: shake, error text, clear, focus first box. Reader reads the error.
4. Reduced motion: no shake.
5. Password: strength text changes with a pause, never per key for a reader.
