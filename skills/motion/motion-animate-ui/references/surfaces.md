# Menus, dialogs, sheets and cards that open

A surface that opens should say where it came from. That is how people know where it will go back to.

| Surface | Comes from | Starts at |
|---|---|---|
| Menu, popover, tooltip | The button that opened it | `scale(0.96)` and a fade |
| Dialog | Its own center; from the button only when it continues that item | `scale(0.98)` and a fade |
| Sheet, drawer | The screen edge it is attached to | Fully outside, no fade |
| Card to detail | The card itself | The card's size and place |
| Toast | The edge it is attached to | 8 px of travel and a fade |
| Backdrop | Nowhere | Fade only |

*Why the scale depends on size:* 4% of a 200 px menu is 8 px. 4% of an 800 px dialog is 32 px, which reads as a zoom.

## The origin is measured, not guessed

Set `transform-origin` to the center of the trigger, limited to the box of the surface, **after** the placement has been decided. A menu that flips above its button but still grows from the top looks as if it belongs to something else. Component libraries expose this value as a CSS variable; use it.

## A shape that grows without stretching its text

Scaling a card to three times its width stretches the letters and the corners. Two ways out:

- Animate the box as a clip or as a background layer, and cross-fade the content at its real size.
- Use a shared-element function that corrects children, and give radius and shadow to it as values.

Titles that exist in both states travel. Everything else fades.

## Closing

Close into where the trigger is **now**: the page may have scrolled. If it is gone or off screen, fade in place. A surface that flies to an empty spot looks like a bug.

Closing starts with three things in the same moment: clicks pass through, focus goes back, and the scroll lock ends. The picture may take 150 ms more.

## Toasts

- In 180 ms with `--ease-enter`. When it times out by itself it leaves in 120 ms with `--ease-exit`; when the person answered it, with `--ease-enter`.
- A second toast while one is open: change the words in place and start the time again. Do not play the entrance twice.
- A toast centered with `translateX(-50%)` loses its place when you animate `transform`. Write both in one value, `translate(-50%, 8px)`, or center it with `inset-inline: 0; margin-inline: auto; width: fit-content`.
- One with Undo takes no clicks from the moment it starts to leave.

## Appearing and leaving in plain CSS

```css
dialog {
  opacity: 0; transform: scale(0.98);
  transition: opacity 150ms var(--ease-enter), transform 150ms var(--ease-enter),
              display 150ms allow-discrete, overlay 150ms allow-discrete;
}
dialog[open] { opacity: 1; transform: none; transition-duration: 220ms; }
@starting-style { dialog[open] { opacity: 0; transform: scale(0.98); } }
```

Where a browser does not support `@starting-style`, the dialog appears at once. That is a fine fallback.

In React, `{open && <Panel />}` removes the panel before it can leave. Keep it mounted until its exit has ended, with the library's presence component.

## Between pages

View Transitions fit a change of page. They work with pictures of the old and the new state, so the person cannot turn them around halfway. Do not use them for menus, tabs or anything pressed quickly.
