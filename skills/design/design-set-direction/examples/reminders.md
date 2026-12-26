# Example: unpaid invoices on a phone

**Request**: "Design a screen for unpaid invoices. Make it feel premium."

**Sentence**: A freelancer, on the phone between two meetings, wants to see who has not paid and remind them, and knows it worked when the row says Reminded. (*Guess: phone first. The request does not say.*)

| Now | One step away | Not here |
|---|---|---|
| Name, amount, days late, Remind | Invoice, past reminders, edit the text | Charts, revenue, tax |

**References**

| Seen | What it solves | What we leave |
|---|---|---|
| A bill-splitting app | Reminds without a fight: the app is the one who asks | Its jokes |
| A mail app | Undo send | |
| A library notice (another field) | States a fact and a date, blames nobody | |

**Versions**

| Version | Bet | Weak when |
|---|---|---|
| **A. List, latest first** | They know whom to press | |
| B. One card at a time | They avoid the task | More than ten invoices |

**Pick: A.** The first need is to see who, and B hides that. From B we take the message, shown before it is sent.

**Known for**: the message is written as a letter with the person's own name under it. People see how they will sound, which is the real fear here.

**"Premium"** became: no banner, one type family, amounts aligned, an answer on touch, and Undo instead of "Are you sure?".

**States**

- Empty: "Nobody owes you. Last payment: Paula, R$ 1,200, Tuesday."
- Failed: the row keeps its place. "Not sent. Paula has no email." and the button Add email.
- Loading: rows in their real shape.

**Not decided**: may a client be reminded twice in a day? I suggest once in three days.
