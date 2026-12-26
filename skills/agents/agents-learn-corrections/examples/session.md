# Example: three corrections, three different ends

Made-up session on a settings screen.

| What the person said | Reason | Is it a rule? | Where |
|---|---|---|---|
| "The Save button was grey and I didn't know why" | A disabled button does not say what is missing | Yes, second time | Skill `design-fix-layout`, rule 10: the button stays enabled and pressing it shows the error |
| "Use `text-muted`, not `#888`" | The hex does not change in dark mode | Yes, and a machine can check it | Lint rule `color-literal`. Nothing written in prose |
| "Call this plan 'Studio'" | It is the name of this plan | No | Only the text was changed |

Proof for the first: the same request, twice, fresh sessions.

| Old text | New text |
|---|---|
| `<button disabled={!valid}>Save</button>` | `<button>Save</button>`, and on submit the message appears under "Email" and takes the focus |

## The same session, learned badly

> Rules added: "Be careful with buttons." "ALWAYS use the correct colours!!" "The plan is called Studio."

The first two change nothing because no agent can tell whether it obeyed. The third will put "Studio" in another project.
