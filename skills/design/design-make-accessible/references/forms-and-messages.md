# Forms and messages

## A field

```html
<label for="email">Work email</label>
<p id="email-hint">We send the invoice here.</p>
<input id="email" name="email" type="email" autocomplete="email"
       aria-describedby="email-hint email-error" aria-invalid="true">
<p id="email-error">Add an @, as in ana@example.com</p>
```

- `type`, `inputmode` and `autocomplete` bring the right keyboard and let the browser fill it in (1.3.5).
- Mark optional fields with the word "optional". If most are optional, mark the required ones.
- A group of radios or checkboxes sits in a `fieldset` with a `legend`.
- The label and its checkbox are one target, with no dead gap.
- Never block paste. People paste passwords and codes from a manager (3.3.8).
- Do not ask again for what they already gave in the same process (3.3.7).

## When to check

| Moment | Do |
|---|---|
| While they type the first time | Nothing |
| They leave a filled field with a clear mistake | Show it |
| They submit | Check everything, focus the first error |
| They correct a field with an error | Clear the error as soon as it is right |

With four or more errors, add a summary on top that links to each field and focus the summary.

## Disabled

Use `disabled` only when an action truly cannot happen, and say why in text next to it. A tooltip on a disabled button cannot be reached by keyboard. One exception: a dialog that asks you to type a name before you delete.

## Live messages

| Message | How |
|---|---|
| Error in a field | `aria-describedby` and focus |
| Saved, copied, 12 results | `role="status"`, already on the page and empty |
| Session ends, payment failed | `role="alert"` |
| Long process | Status at start, now and then, and at the end. Not each percent |

Wait about half a second after typing before you announce a result count, or it speaks over the person.

## Images

Ask what is lost without it. Nothing: `alt=""`. Information: say the information ("Sales doubled from May to June"), not the picture ("chart"). Inside a link or button: say where it goes or what it does. A complex chart also gets its table.

## Time

If a session ends, warn before and let them extend it (2.2.1). Keep what they typed after signing in again.
