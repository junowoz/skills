# Untangle the structure

One question decides everything: **when this changes, what else has to change?** Things that change together should sit together. Things that change for different reasons should not know each other.

*Why it pays:* the next person or agent reads less to make a change, and a break shows up where it was made.

## 1. Agree on the scope

Work on a branch. Behavior stays the same. Ask once whether to include two extras: removing comments that repeat the code, and removing tests that cannot fail. Without a yes, leave both.

The checks have to pass before you start. Where there is no test, first write one that records what the code does today.

## 2. List before you change

| What you find | How it looks | The usual repair |
|---|---|---|
| **Tied, but it does not show** | The same rule in three files; a call that only works after another call; a global set elsewhere | One place owns it, and the others ask |
| **Tied for no reason** | Checkout imports a detail of one payment company; a general function has an option for one caller | Depend on what changes less; move the special part to the caller |
| **There for nothing** | A wrapper that only calls through; a setting nobody sets; code nobody uses | Remove it |
| **Exception** | `if (id === 42)`, a `sleep`, a swallowed error, a skipped test | Ask what the design did not foresee |

The history is evidence: files that appear in the same commits belong together, whatever their folders say.

Exceptions are the best clue. Several of them often come from one missing idea. For example, a refund button, a refund email and a refund report that each test for "paid by transfer" all lack one thing: a payment method that knows how it is refunded.

Write the repair as a heading with the problems it solves below it. A repair that solves only one small thing goes to the end of the list, or off it.

## 3. Change in steps

- One idea for each commit, and the checks pass at each.
- Moving and changing are separate commits. Mixed, nobody can review them.
- Do not hunt for bugs on the way. Note them.
- Do not add a layer for a future that nobody asked for. Two similar pieces that change for different reasons may stay two.
- Keep a file with decisions. In long work your own memory will be cut.

**Comments**, if agreed: remove those that say what the next line does. Keep those about the world outside, such as "the bank sends the date without a zone".

**Tests**, if agreed, and last, since they protect the work: remove those that cannot fail, and rewrite those that break when only the inside changes.

## 4. Stop

Stop when an ordinary change lands in one place, nothing stable imports something that changes often, and a fresh reader finds nothing worth the risk. It is not finished when nothing could be nicer: that never comes.

Report the number of exceptions before and after, what a typical change touched before and touches now, and what you left alone and why.
