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

## What emulation does not show

Sticky hover, the browser bar, the keyboard, the bounce, the safe areas and how it feels. Open the page on a real phone through the local network. Use one that is some years old, in one hand, with the keyboard open, and once in landscape. If you had no phone, write "not checked on a phone" next to each of these.
