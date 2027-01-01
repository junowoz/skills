---
name: code-prepare-launch
description: "Take a project from 'mostly works' to ready to publish in one continuous pass: merge pending work, shorten the flows, remove duplication, update dependencies, hunt bugs, test every platform, check payments, sign-in, security, SEO and store rules, and leave only the keys and accounts the owner must supply. Use it when someone says 'ship ready', 'production readiness', 'audit everything', 'make it 100% functional', 'ready to launch', 'deixa pronto para produção', 'audita tudo', 'déjalo listo para producción' or 'listo para publicar'. For one change use code-ship-change. For the App Store and Google Play steps of a phone app use mobile-launch-app."
license: MIT
metadata:
  author: junowoz
  summary: "Checks a product before launch"
---

# Prepare the launch

One pass that ends with a project the owner can publish after adding keys. You run the order; narrower skills do the detailed work when they are installed. If one is missing, use the checklists in `references/checklists.md` and say so.

## 0. Fill in the context first

Read the repository for what it can tell you (README, agent rules file, manifests, CI, open pull requests). Ask the owner only for the rest, in one message, and keep working while you wait.

```
Project:            name, and what it does in one sentence
Stack:              framework, backend, database, hosting
Platforms:          Web / PWA / iOS / Android / API, only the ones that exist or are asked for
Main user and job:  who uses it and what they must get done
Flow change:        current main flow -> wanted main flow
Client deliverables: PDFs, reports, emails, exports
Pending work:       collaborators, branches, open pull requests
References:         prototypes, designs, documents
Deploy rule:        what a push to the main branch does, and who may trigger it
Out of scope:       what must not be touched
Owner supplies:     keys, accounts and choices that stay with the owner
```

A platform the project does not have is out of scope. *Why:* this skill lists many areas, and an agent that treats the list as a wish list builds a mobile app nobody asked for. Write "not applicable" in the report. Something the main job cannot work without is in scope even if nobody listed it, such as the date on a booking or a message to the owner when one arrives. Add the smallest version and say so.

For a small project (one server, a few pages) do this in one pass: run the main flow, fix what loses data, money or access, then sections 6 and 8. *Why:* the full table on ten files costs more than the project.

## 1. Rules of the pass

| Rule | Why | Bad | Good |
|---|---|---|---|
| Ask only for what cannot be undone or changes the product (price, deleting user data, renaming a public id, publishing). Decide the rest and write it down | A pass that stops for each small choice never ends | "Should the helper live in `lib` or `utils`?" | "Moved it to `lib`, where the other nine are. Listed under decisions." |
| The project's own rules win over this skill | They encode reasons you cannot see | Adding a dependency the rules forbid | Listing it as blocked, with the rule |
| Read the current official page for any SDK, API or store policy | These change every few months, and a remembered rule gets an app rejected | "Apple requires X" | "Apple requires X (guideline 3.1.1, read today, link)" |
| Measure before and after | "Faster" cannot be checked | "Improved load time" | "LCP 4.1 s to 1.9 s, slow phone profile, median of 5" |
| One concern per commit, never a red commit | A mixed commit cannot be reverted alone | "various fixes" | "Reject a second submit while the first is pending" |
| Nothing is deployed, submitted or sent to real people unless the owner said so in this conversation | It cannot be taken back | Pushing to main "to check the build" | A draft pull request and a preview |
| Never read, print or commit a real environment file | Logs and transcripts are copied to places you do not control | `cat .env` | Work from `.env.example` |

## 2. Order

Read-only audits first, in parallel. Then fixes, ordered so that two changes never edit one file at the same time.

| Phase | Work | Helpful skills |
|---|---|---|
| A. Base | Merge pending work into one updated base; record the baseline | code-ship-change |
| B. Audits, read only | Flows, architecture, dependencies, bugs, tests, security, web, stores. Each finding has file, line, scenario and fix | design-test-screen, a security audit skill |
| C. Triage | One list: data loss and security, broken flows, money, then polish. Drop what does not reproduce | |
| D. Fixes | One owner per area of files. Each fix has a test | the skill of the area |
| E. Interface | On the fixed base, because polish on a screen that will be deleted is waste | design-polish-screen, design-fix-layout, motion-animate-ui, writing-remove-ai-tone |
| F. Gate and handoff | Sections 6 and 7 | agents-close-session |

When you delegate, give the goal, the files owned, what not to touch, how to verify and the report shape. Give a reviewer the code, not your conclusion: a reviewer who is told the answer tends to confirm it.

## 3. Pending work

0. With no git repository, copy the folder before you change it, and say that there is no history to go back to.
1. List every open pull request and remote branch, with owner, age and size.
2. Merge it, finish and merge it, or close it with a written reason. In a conflict, the newer **intent** wins, not the newer date: a late rebase of an old idea looks new.
3. Work that belongs to someone else is closed or merged only with their word or the owner's.
4. Bring in designs and assets kept outside the repository.
5. Record the baseline: test counts, build size, slowest page, lint and type errors.

## 4. Flow map

1. Map each flow as steps: first visit, sign-up, sign-in, the main job, payment, settings, export, delete, every error and empty state. One table per flow, one row per screen.
2. For each step ask: can it go, can it merge with its neighbour, can the value be inferred instead of asked?
3. Replace the old main flow with the wanted one and delete the old screens, routes, copy and tests. *Why:* two live flows double every later change, and people land on the wrong one.
4. Count steps to first value before and after. The number goes down, and nothing the user needs is lost.

See `examples/flow-map.md`.

## 5. The areas

Work through `references/checklists.md`: architecture, dependencies, bugs, tests, speed and feel, deliverables, payments, sign-in and account, security and privacy, web and stores.

## 6. Handoff

- A commented example environment file with made-up values. The program refuses to start with an example password or key. *Why:* someone always deploys the example.
- Where the data lives, whether it survives a new deploy, and how it is backed up and restored.
- A table of variables: name, service, where to get it, where to set it, secret or not.
- The ordered list of what only the owner can do: create accounts, verify domains, sign agreements, add production keys, press publish. Agreements and payments are always a person's step.
- Choices that change without code (model name, switches) are configuration, in the same table.

## 7. Done means

- [ ] Pending pull requests and branches merged, or closed with a reason
- [ ] Flows mapped and shortened, old flow deleted
- [ ] No known duplication; new rules written where the next agent reads them
- [ ] Tests green on every platform in scope; the full check command passes
- [ ] Payments and sign-in work in test mode on every platform in scope
- [ ] No open blocker in security, privacy, web or stores
- [ ] Only the keys and accounts of section 6 are missing

Do not tick a box you did not verify. An unticked box with its reason is a correct result.

## 8. Report

Short, in the owner's language, for someone who was not watching: what changed by area with before and after; bugs fixed and open; decisions taken without asking, each with its reason, so one can be reversed; what is blocked and by what; what the owner must do now, in order.
