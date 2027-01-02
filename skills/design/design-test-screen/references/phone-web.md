# A web page that feels right on a phone

Most reports of "it feels like a website" come from ten small things. Each has a cause, and nearly all are one line of CSS. Look here before you write JavaScript.

| What you notice | Why | Fix |
|---|---|---|
| Hover color stays after a tap | Touch imitates hover | Put hover inside `@media (hover: hover) and (pointer: fine)` |
| Gray flash on tap | The browser's own feedback | `-webkit-tap-highlight-color: transparent`, **and** your own `:active` |
| Page zooms into a field | Text below 16 px on iOS | 16 px in fields on touch. Never block zoom |
| Button hidden below the browser bar | `100vh` is the tallest case | `100dvh` for an app, `100svh` for a first screen |
| Tap answers late | Waits for a double tap, or reacts on release | `touch-action: manipulation`, and feedback on press |
| Pulling a sheet reloads the page | The scroll passes to the page | `overscroll-behavior: contain` on the panel |
| Content stops at the notch, or hides below the home bar | No safe areas | `viewport-fit=cover` and padding with `env(safe-area-inset-*)` |
| Long press selects the button's text | It is text to the browser | `user-select: none` on controls only, with `-webkit-touch-callout: none` when the control is a link or a picture |
| Text grows by itself in landscape | iOS enlarges it | `-webkit-text-size-adjust: 100%` |
| Page moves while you swipe a carousel | Two owners for one gesture | Native scroll with `scroll-snap`, or `touch-action: pan-y` |
| Bar on top has the wrong color | One color for both themes | `theme-color` for light and for dark |
| Keyboard covers the field or the button | Only the visible area shrinks | `interactive-widget=resizes-content` on Android, `visualViewport` on iOS |
| Wrong keyboard | Field has no type | `type`, `inputmode`, `autocomplete`, `enterkeyhint` |

- Do not detect a phone by its name or its width. Ask what it can do: hover, precision, safe areas. A tablet with a mouse has both.
- Bad: `user-select: none` on `body`. People can no longer copy an order number.

## The keyboard and the send button

On a short form, the field and the button that sends it should both stay above the keyboard, also after an error appears below the field. When the field takes focus and when the error shows, wait until `window.visualViewport` stops changing, then scroll so that both fit. Otherwise people close the keyboard to find the button.

A press on the button takes focus from the field, so the keyboard closes. If the form then finds a mistake and focuses the field again, the keyboard closes and opens in front of the person. For a touch press only, keep the focus where it is:

```js
let touch = false;
button.addEventListener("pointerdown", (event) => (touch = event.pointerType === "touch"));
button.addEventListener("mousedown", (event) => {
  if (touch && form.contains(document.activeElement)) event.preventDefault(); // click still fires
});
```

- Bad: preventing `pointerdown` or `touchstart`. The press may not arrive at all.
- Good: the code above, then a wrong value sent twice on a real phone. The keyboard stays open.

When the form succeeds and stays on screen, call `blur()` on the field to put the keyboard away.

## What emulation does not show

Sticky hover, the browser bar, the keyboard, the bounce, the safe areas and how it feels. Open the page on a real phone through the local network. Use one that is some years old, in one hand, with the keyboard open, and once in landscape. If you had no phone, write "not checked on a phone" next to each of these.

## Sources

Emil Kowalski's public skill on native feel on phones showed the keyboard closing on a send press. The text and code here are ours.
