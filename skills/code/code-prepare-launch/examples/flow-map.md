# Example: a flow map that removes steps

Made-up product: an app where a technician records a site visit.

## Before

| # | Screen | What the person does | Remove, merge or infer? |
|---|---|---|---|
| 1 | Choose a project | Picks from a list | **Infer**: the phone's place and today's schedule name it. Show it, let them change it |
| 2 | Choose a template | Picks one of nine | **Infer** from the project; the last one used is right most days |
| 3 | Date and time | Types both | **Remove**: it is now |
| 4 | Notes | Types | Keep: this is the job |
| 5 | Photos | Adds from another screen | **Merge** into notes |
| 6 | Review | Reads it all again | **Merge**: the note is already on screen |
| 7 | Confirm dialog | "Are you sure?" | **Remove**: offer undo |
| 8 | Done | | Keep |

## After

Open, write or add photos, save. 8 steps to 3. The inferred project, template and time stay visible and editable, because an inference the person cannot correct is a bug.

## A bad version of the same table

> "Simplified the flow and improved the experience."

It names no step, gives no count, and nobody can tell what was lost.
