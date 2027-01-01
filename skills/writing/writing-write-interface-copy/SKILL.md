---
name: writing-write-interface-copy
description: "Write or review the words inside a product: buttons, labels, errors, confirmations, empty states, messages, settings, onboarding, dates and numbers, with one name for each thing and text that can be translated. Use it when someone says 'UX writing', 'microcopy', 'error message', 'button label', 'empty state', 'this text is confusing', 'texto do botão', 'mensagem de erro', 'microcopy', 'texto da interface' or 'mensaje de error', and whenever you write a string that a user will read. For articles, emails and posts use writing-remove-ai-tone."
license: MIT
metadata:
  author: junowoz
  summary: "Buttons, errors, confirmations, empty states, dates and plurals"
---

# Write interface copy

People do not read an interface. They look for the word that lets them go on. Good copy is the word they already had in mind, in the place where they look.

The product's voice wins over this skill. If there is a glossary or a style guide, read it first. If a string only differs from your taste, leave it.

## Start with what is there

1. Find the strings: `t(`, `i18n`, `locales/`, `messages/`, `.strings`, and text inside components.
2. List the word used for each thing and each action. Two words for one thing ("Workspace" and "Team") is the most common fault and the most confusing, because people think there are two things.
3. Write new text with the words on that list.

## The rules

### 1. A button says what happens

Verb, and the thing if it is not obvious: "Send invoice", "Delete 3 files". One to three words.

- Bad: "OK", "Submit", "Yes".
- Good: title "Delete this project?" and buttons "Delete project" and "Cancel". The buttons can be understood without the title.

A flow keeps its words. If the button says "Publish", the message says "Published", not "Your post is live".

### 2. An error gives the way out

What happened, then what to do. Two sentences at most, next to where it happened. Say it as an instruction and not as blame.

| Bad | Good |
|---|---|
| Invalid input | Enter a date after today |
| Oops! Something went wrong | Not saved. Check your connection and try again |
| Error 402 | Your bank refused the card. Try another card or call the bank |
| Password too short | Use at least 12 characters |

Never show the raw message of a server. If you do not know the cause, say what did not happen and what is safe: "The payment did not go through. You were not charged." Only write that last sentence when the system knows it. When a payment ends with no answer, say that: "We do not know yet if the payment went through. Check your bank before you try again." A person told to just try again may pay twice.

### 3. Undo before you ask

If it can be reversed, do it and offer Undo. Ask only when it is final, costly or affects others. Then the title names the action and the thing, the text says what is lost, with numbers, and the button repeats the verb. "Are you sure?" says nothing. An action that can be reversed but costs something meanwhile, such as canceling a plan, also asks, and says from when it counts and how to come back.

- Good: "Delete Acme? This removes 12 invoices and their links. You cannot undo it." Buttons: "Delete Acme", "Keep it".

### 4. An empty place says what goes there

What this is, why it is worth it, and one action. No results: repeat the search and offer a way back. "No invoices for 'acne'. Clear search." All done is not empty: "Nothing to approve."

### 5. Messages say what changed

"Invoice sent to Paula" and not "Success!". The thing first, then what happened, then Undo when it is possible.

### 6. Labels and settings

- A label is a noun ("Work email"). A placeholder is an example (`ana@example.com`) and never the label.
- Tell the rule before the mistake: "At least 12 characters" below the field, from the start.
- A switch names what is on: "Send read receipts". "Don't send" turned off makes people think twice. If the stored setting has the opposite meaning (`emailOptOut`), turn the value around in the code and keep the positive label. Changing only the words would flip what people already chose.
- A link says where it goes: "See prices" and not "Click here". Screen readers list links with no text around them.

### 7. Simple, short, for everyone

- The important word comes first. "Delete account" and not "Would you like to delete your account?"
- Short words, present tense, "you". No "please" in a control and no "successfully".
- Sentence case everywhere, unless the product chose another: names are then easy to see.
- Numbers as digits.
- No idioms and no jokes in errors, money or loss. A joke is one more thing to read for someone who already has a problem.
- "Choose" or "select" when the device can be touched or clicked.

### 8. Match the moment

| Moment | Tone |
|---|---|
| Daily work | Almost invisible |
| First time, success | Warm, brief |
| Waiting | Honest: what is happening and for how long |
| Error | Calm, exact |
| Money, loss, security | Serious, complete, no decoration |

### 9. Do not trick anyone

The price, the renewal and the end date are where the decision is made. "No thanks" is a neutral text, not "No, I hate saving money". Canceling is called Cancel.

### 10. Write whole sentences for translation

`"You have " + n + " files"` breaks in other languages, because the order changes and some have six plural forms. Use one message with a plural rule. Numbers, dates and money: `references/data-and-languages.md`.

## Before you finish

- [ ] Read only titles and buttons. Is the story still clear?
- [ ] Read it aloud. Would you say it to someone at your desk?
- [ ] Each error has a way out.
- [ ] One word for each thing, checked with a search.
- [ ] 30% longer still fits.
- [ ] `node scripts/check-copy.mjs <src, locale folder or the file with the text>`. Read how many files it checked: text kept in a `.js` or `.json` with an unusual name is read only when you name the file.

Deliver a table: where, now, new, why. Mark what only the owner can confirm, such as a refund rule. Examples: `examples/before-after.md`.
