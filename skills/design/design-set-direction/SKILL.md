---
name: design-set-direction
description: "Decide how a new screen, flow or product should work and feel before it is built: what comes first, what waits, which reference to learn from, what makes it recognizable, and which of several prototypes to keep. Use it when someone says 'design this', 'new screen', 'new app', 'redesign', 'give me options', 'make it feel premium', 'it looks generic', 'prototype', 'direção de design', 'cria a tela', 'redesenha', 'ficou genérico' or 'rediseña', and when someone asks 'how do other products solve this' or 'which library should we use'. To finish a screen that exists, use design-polish-screen."
license: MIT
metadata:
  author: junowoz
  summary: "Decides what a new screen is for, what comes first, and what to learn from others"
---

# Set the direction

A generic screen is usually a screen where nobody decided anything. The style comes last. First come one person, one job, and a clear idea of what may wait.

If the project has a design system, the look (type, color, radius, components, motion) comes from there. This skill decides what to build with it.

## 1. Say it in one sentence

"**Who**, in **what situation**, needs to **do what**, and knows it worked when **what**."

- Bad: "A dashboard for freelancers." It allows everything, so it decides nothing.
- Good: "A freelancer, on the phone between two meetings, wants to see who has not paid and remind them, and knows it worked when the row says Reminded."

The second one already decides the size of the screen, the order and the main button. If the request does not say this, write your best guess and mark it as a guess.

## 2. Decide what waits

List everything the screen could show. Put each in one group:

| Now | One step away | Not here |
|---|---|---|
| Needed to act | Needed sometimes | Belongs elsewhere, or nowhere |

- **One main action per view.** Two strong buttons ask the person to do your job.
- **Reveal when it matters.** Show the card fields when card is chosen. But never hide something people compare or need every day: hiding is not simplifying.
- **Split a form when an answer changes the next question.** Four related fields stay together. Cutting them into four screens only adds taps.
- **Stay in place for a short task** (sheet, popover, inline). Use a page for something long or worth a link.
- **Always clear: where am I, what can I do, how do I go back.**

## 3. Learn from references

Find three to five products that solved **this problem**, one of them from another field. For each write what it solves and what you would not take. When research is all they asked for, answer with one recommendation, or with a brief that another agent can build from. `references/research.md`.

When the answer depends on a hard part, such as a date picker or drag and drop, decide whether to build or install it before you draw it: `references/build-or-install.md`.

- Bad: "Make it like Linear."
- Good: "Linear shows a change before the server confirms it. For reminders we do the same, with Undo."

Take the reason, never the picture, text or code.

## 4. Choose one thing to be known for

One idea that a person could describe to a friend, coming from the subject: an invoice that looks like paper being stamped; a run shown as its route. Then keep everything around it quiet.

If you can put a competitor's logo on the screen and nothing feels wrong, there is no direction yet. The list of habits to avoid is in `design-polish-screen` (`references/generic-look.md`).

## 5. Make versions that differ in structure

When the way is not clear, make two or three. They differ in **what comes first or how it works**. Three colors of one layout is one version.

| Version | Bet | Good when | Weak when |
|---|---|---|---|
| A. List by debt | People act on the largest | Few clients | Many small debts |
| B. One at a time | People avoid the task | Phone, two minutes | They want an overview |

Use real content, long names and an empty account. Prototype what is uncertain: a gesture needs a phone, an order needs only boxes. Then recommend one, say why, and build on it. The person can pick another, so keep the table. `references/prototype.md`.

## 6. Check it against the principles

| Principle | Ask |
|---|---|
| **Clear** | Does a new person know what to do in a few seconds? |
| **In control** | Can they undo, leave and come back without loss? |
| **Honest** | Does it say the price, the wait and the risk before the tap? |
| **Familiar** | Do known things work the known way? Be new where it helps, not in a date field |
| **Continuous** | Do things come from somewhere and stay themselves? (`motion-animate-ui`) |
| **For all** | Does it work by keyboard, in large text, in a long language? (`design-make-accessible`) |
| **Cared for** | Are the empty, error and settings screens as good as the first one? |
| **A little joy** | Is there one good surprise in a rare moment, and none in a daily one? |

They are in order. When two conflict, the higher one wins. Joy never costs clarity.

## Deliver

If the request also asks for the screen, do both in one go: write this page first, then build your pick. Stopping for approval in the middle gives them half of what they asked for.

One page, before code: the sentence, now / one step away / not here, the versions with your pick, the idea it is known for, the states (empty, loading, error, full, no access), and what you guessed. Example: `examples/reminders.md`.

Then build with `design-fix-layout` for structure, `design-set-type-and-color`, `writing-write-interface-copy` and `motion-animate-ui`, and try it with `design-test-screen`. If one is not installed, go on with the project's own rules and say which check was not made.
