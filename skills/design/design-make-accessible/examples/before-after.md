# A filter menu, before and after

## Before

```jsx
<div className="chip" onClick={() => setOpen(!open)}><FunnelIcon /></div>
{open && <div className="panel">
  <div onClick={() => pick("late")} style={{ color: status === "late" ? "red" : "" }}>Late</div>
</div>}
```

Task: "Show only late invoices", with a keyboard. You cannot start. With a screen reader, nothing says that a filter exists.

## After

```jsx
<button type="button" aria-expanded={open} aria-controls="filters" onClick={toggle}>
  <FunnelIcon aria-hidden="true" /> Filter
</button>
{open && (
  <fieldset id="filters" onKeyDown={(e) => e.key === "Escape" && closeAndReturnFocus()}>
    <legend>Status</legend>
    <label><input type="radio" name="status" value="late" checked={status === "late"} onChange={pick} /> Late</label>
    <label><input type="radio" name="status" value="paid" checked={status === "paid"} onChange={pick} /> Paid</label>
  </fieldset>
)}
<p role="status">{message}</p>
```

No menu role was needed. Radios already have the arrows, the state and the group name.

## Report

| Severity | Where | Who is stopped, at what | Criterion | Fix |
|---|---|---|---|---|
| Blocks | `Filters.jsx:1` | Keyboard users cannot open the filter | 2.1.1 | `<button>` |
| Blocks | `Filters.jsx:1` | Screen reader users do not hear a name | 4.1.2 | Visible word "Filter" |
| Hinders | `Filters.jsx:3` | The selection is only a red word | 1.4.1 | Radio with its own mark |

Tested: keyboard in Chrome, 320 px, 200% text. Not tested: a real screen reader.
