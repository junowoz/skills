# Three small screens, bad and good

## 1. A dashboard nobody asked for

- **Bad:** four equal tiles (Revenue, Users, Growth, Score), each with an icon and a green arrow. Nothing can be done from any of them.
- **Good:** "3 invoices are overdue, $4,120" at the top with **Send reminders**, then the list of the three, then the month's total in one line.
- **Why:** the person opens the screen to act on late invoices. Equal tiles hide that among numbers they cannot use.

## 2. A form error

- **Bad:** the submit button is grey with no reason. Or, after pressing it, a toast says "Something went wrong".
- **Good:** the button stays active. Pressing it moves focus to the first problem, with the message under the field: "Enter the 5 digits of the ZIP code". The typed values stay.
- **Why:** a disabled button cannot say what is missing, and a toast leaves before it is read.

## 3. A settings row

```html
<!-- bad: no name for the switch, 20 px target, colour is the only sign -->
<div class="row"><span>Email me</span><div class="toggle green" onclick="save()"></div></div>

<!-- good -->
<label class="row">
  <span>Email me when a report is ready</span>
  <input type="checkbox" role="switch" checked>
</label>
```

- **Why:** the label makes the whole row the target and gives the switch a name. "When a report is ready" says what the person agrees to. The position of the switch shows its state without colour.

## What a finished report line looks like

> Controls and states: 1 → 3. The switch had no accessible name and a 20 px target; now the row is the label, 48 px high. Focus ring checked in both themes.

A bad one: "Improved accessibility and made it look modern." It cannot be checked.
