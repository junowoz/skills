# Number input with moving commas

Source: Family clip by Benji Taylor (reported by the archive), plus third-party recreations (nanda tutorial, a React Native Reanimated version, others). Mechanics below are described from captions. All numbers are our proposals.

## Use when
- A person types an amount on a custom number pad: send, swap, buy, top up.
- The grouping separator appears or disappears while typing and the jump would look cheap.

## Skip when
- A normal text field with the system keyboard. Format on blur instead.
- Read-only totals that change by data refresh. Use a counter there, not keyed cells.
- Locale uses a separator you cannot place per cell (see Locale below). Then format plain and animate only the new digit.

## Trigger
Each keypress on the pad (digit, decimal point, delete). Hold on delete repeats after 400 ms at one key per 60 ms (proposal).

## Layout
- A flex row. Each digit is one keyed cell. Each separator is its own keyed cell.
- Key digits by their index in the digit string. Key separators by their group number counted from the right (`sep-1`, `sep-2`). The same separator then survives when a digit is added on the right.
- Use `tabular-nums` so digits have equal width. Reserve no fixed width: the row is centred and grows.
- A currency sign sits outside the animated cells. Decimals are plain keyed cells (`f-0`, `f-1`) with no separator logic.

## Motion (proposals)
| Part | Motion |
|---|---|
| New digit | from `y: 60%` and opacity 0 to rest. Spring 300/30 |
| Replaced or deleted digit | leaves upward on typing, downward on delete. 60 to 70 percent of the entrance time |
| Separator appearing | width 0 to auto with opacity, same spring. Neighbours slide through the layout animation |
| Separator leaving | the mirror |
| Row | `layout` on the row and on each cell, `AnimatePresence mode="popLayout"` |

Set the exit direction through `custom` on `AnimatePresence`, because exiting children cannot read new props.

## Insufficient funds
- Over the balance: digits turn to the error colour (theme variable) and shake horizontally.
- Shake: about 6 px, 3 left-right cycles, about 250 ms. One shake per keypress that stays over the limit. The code below re-triggers it with a counter, not with the `over` flag alone (the flag flips only once).
- Helper line below changes its words per extra digit past the balance ("Not enough", then a short second line). Keep the copy plain. Do not joke about money.
- Easter egg: when the amount passes a very large ceiling (a product choice), one extra line of copy is allowed. It is a single string, shown only there, and never on a screen where the person is stressed (failed payment). Skip it if unsure.
- The Continue button disables and says why in text, not only in colour.
- Haptic on phones: one short error pulse per shake. Web: none (see `feedback-policy.md`).

## Reduced motion
Swap digits with no travel. Keep the error colour and the helper line. No shake.

## Accessibility
- The visible cells are `aria-hidden`. Next to them keep one visually hidden element with the full formatted value in `role="status"` (polite). Update it on pause, not on each key (debounce 400 ms). The code below does this.
- The pad is real buttons with names ("1", "Delete", "Decimal point"). Support a hardware keyboard on the web: digits, Backspace, comma or period.
- Error is in text, not only red.

## Performance
Transform and opacity plus layout of a row with at most about 15 cells. Cap input length (for example 12 digits) so the row cannot grow without bound. No blur here.

## Locale
Group size and symbol depend on the locale (1,234 or 1.234 or 12,34,567 in some). Build the cells from `Intl.NumberFormat(locale).formatToParts(value)`: each part of type `group` becomes a separator cell, `integer` parts split into digits. Never assume groups of three or a comma.

## Money rule
Keep the amount as a digit string, never as a float. Convert to integer minor units (cents) once, and compare with the balance as integers. Most ledgers store money as integer minor units. The hook below does this.

## Code (React, Motion)
Variable names such as `--color-error` are placeholders: map them to the project's tokens.
```tsx
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

const SPRING = { type: "spring", stiffness: 300, damping: 30 } as const;
const EXIT = { duration: 0.13, ease: [0.16, 1, 0.3, 1] } as const; // tween, about 65% of the entrance
const MAX_DIGITS = 12;
const DECIMALS = 2;

// raw: "0", "12", "12.", "12.5". One dot at most. No leading zeros.
export function useAmount(balanceMinor: number) {
  const [raw, setRaw] = useState("0");
  const [dir, setDir] = useState<1 | -1>(1);
  const [tick, setTick] = useState(0); // +1 per keypress, re-triggers the shake
  const press = useCallback((k: string) => {
    setTick((t) => t + 1);
    setDir(k === "del" ? -1 : 1);
    setRaw((r) => {
      if (k === "del") return r.length > 1 ? r.slice(0, -1) : "0";
      if (k === ".") return DECIMALS > 0 && !r.includes(".") ? r + "." : r;
      const [i, f = ""] = r.split(".");
      if (r.includes(".") ? f.length >= DECIMALS : i.replace(/^0$/, "").length + 1 > MAX_DIGITS) return r;
      return r.includes(".") ? r + k : i === "0" ? k : r + k;
    });
  }, []);
  const [i, f = ""] = raw.split(".");
  const minor = Number(i) * 10 ** DECIMALS + Number(f.padEnd(DECIMALS, "0")); // safe below 2^53
  return { raw, dir, tick, press, minor, over: minor > balanceMinor };
}

type Cell = { key: string; char: string; kind: "digit" | "sep" };

export function toCells(raw: string, locale = "en-US"): Cell[] {
  const [i, f] = raw.split(".");
  const parts = new Intl.NumberFormat(locale, { useGrouping: true }).formatToParts(BigInt(i));
  const dec = new Intl.NumberFormat(locale).formatToParts(1.1).find((p) => p.type === "decimal")?.value ?? ".";
  let di = 0, g = parts.filter((p) => p.type === "group").length;
  const cells: Cell[] = [];
  for (const p of parts) {
    if (p.type === "group") cells.push({ key: `sep-${g--}`, char: p.value, kind: "sep" });
    else if (p.type === "integer") for (const ch of p.value) cells.push({ key: `d-${di++}`, char: ch, kind: "digit" });
  }
  if (f !== undefined) {
    cells.push({ key: "dec", char: dec, kind: "digit" });
    [...f].forEach((ch, n) => cells.push({ key: `f-${n}`, char: ch, kind: "digit" }));
  }
  return cells;
}

export function AmountRow({ raw, dir, tick, over, label }: { raw: string; dir: 1 | -1; tick: number; over: boolean; label: string }) {
  const reduce = useReducedMotion();
  const shake = useAnimationControls();
  const [spoken, setSpoken] = useState("");
  useEffect(() => { if (over && !reduce) void shake.start({ x: [0, -6, 6, -6, 6, -6, 6, 0], transition: { duration: 0.25 } }); }, [tick]); // once per key while over
  useEffect(() => { const t = setTimeout(() => setSpoken(label), 400); return () => clearTimeout(t); }, [label]); // debounce for readers
  return (
    <>
      <motion.div
        layout
        animate={shake}
        className="flex items-baseline justify-center tabular-nums"
        style={{ color: over ? "var(--color-error)" : "var(--color-text)" }}
        aria-hidden
      >
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          {toCells(raw).map((c) => (
            <motion.span
              key={c.key}
              layout
              custom={dir}
              initial={{ y: "60%", opacity: 0, width: c.kind === "sep" ? 0 : "auto" }}
              animate={{ y: 0, opacity: 1, width: "auto" }}
              exit={(d: number) => ({ y: d > 0 ? "-60%" : "60%", opacity: 0, transition: EXIT })}
              transition={SPRING}
            >
              {c.char}
            </motion.span>
          ))}
        </AnimatePresence>
      </motion.div>
      <span role="status" className="sr-only">{spoken}{over ? ". Not enough balance." : ""}</span>
    </>
  );
}
```
`dir` is 1 while typing and -1 after a delete. `label` is the formatted amount with currency, built with `Intl.NumberFormat(locale, { style: "currency", currency }).format(minor / 10 ** DECIMALS)` for reading only. Honour reduced motion by wrapping the tree in `<MotionConfig reducedMotion="user">`. The shake is skipped when `useReducedMotion()` is true.

## SwiftUI and React Native
- SwiftUI: `Text(value, format: .number).contentTransition(.numericText())` rolls digits but does not move commas as separate cells. For separate cells use an `HStack` of `ForEach` with stable ids and `.transition(.move(edge: .bottom).combined(with: .opacity))` inside `withAnimation(.snappy)`. Error: `.sensoryFeedback(.error, trigger:)`.
- React Native: Reanimated layout animations (`entering`, `exiting`, `layout`) on each cell with the same keys. Haptic through `expo-haptics` notification type error.

## Test
1. Type 1 to 7 digits, then delete back to 0. Commas appear at 4 and 7 digits and leave at the same counts. Replay at 0.25x.
2. Type past the balance: shake once per key (also on the second and third key while still over), colour and copy change, button disabled with a reason. Type 0, 0, 5: no leading zeros. Type a dot twice: ignored. Compare with a balance of 1000.00: 1000.01 is over, 1000.00 is not.
3. Reduced motion on: no travel, no shake, colour stays.
4. Screen reader: one announcement after you stop typing, not one per key.
5. 320 px wide with 12 digits: no overflow (reduce the font size by a step, do not clip).
