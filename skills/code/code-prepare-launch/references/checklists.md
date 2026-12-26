# Checklists by area

Use the sections the project has. Write "not applicable" for the others.

## Architecture and code
- Folder layout, layers and import direction match the project's stated pattern.
- Find duplication with a tool (jscpd, for example) and by reading: the same rule, formatter, validation, fetch wrapper or query in two places becomes one module. *Why:* the second copy is the one that misses the next fix.
- Markup that repeats a component is replaced by it. Two near-identical components become one with a variant.
- One pattern each for data fetching, state, errors and validation, named in the rules file.
- Remove dead code: unused exports, files, routes, copy keys, variables, flags that are always on.
- Write each rule that would have prevented a finding into AGENTS.md, CLAUDE.md or CONTRIBUTING.md, with its reason.

## Dependencies and platform
- Patch and minor updates together. Each major alone, after its migration guide, with the tests after each. *Why:* when five majors land together, nobody knows which one broke the build.
- Read the release notes since the installed version. Adopt what removes code or fixes a known problem, never what is only new.
- For store platforms, read the current Apple and Google developer news for required changes.
- Run the vulnerability audit and fix what is reachable.

## Bugs
- Read each flow's code path end to end. Look for races and double submits, state that survives sign-out, missing empty, loading and error states, time zones and locales, long and non-Latin text, zero and very large counts, offline and slow network, a session that expires in the middle of a form.
- Reproduce before fixing. A fix with no failing test first is a guess.
- One list: bug, where, how it was found, fixed with which test, or open with the reason.

## Tests
- Unit tests for rules. Integration tests for each endpoint, with isolation between two users. End-to-end tests for each mapped flow.
- Screens at 320, 390, 768, 1280 and 1920 px, light and dark, keyboard only, screen reader labels, reduced motion.
- Delete tests that assert nothing. See code-speed-up-ci.

## Speed and feel
- Every action answers at once: optimistic update with rollback and a message on failure. Payments, irreversible deletes and anything another person acts on stay pessimistic, because a false "done" costs more there than a wait.
- Measure and fix: bundle size per route, unneeded renders, image formats and sizes, cold start, largest contentful paint on a slow phone profile.
- Contrast, 44 px touch targets, labels, focus order, text that scales.

## Client deliverables
For each PDF, report, email and export: clear hierarchy, one type system, readable on a phone and on paper, correct page breaks, real data in each state (empty, one row, a thousand rows), generation time measured. Show before and after.

## Payments
- iOS: In-App Purchase. Android: Play Billing. Web: the payment provider with a signed, idempotent webhook. Check the current store rules for links to outside payment; they differ by country and change.
- One subscription model in the backend. Access comes from verified provider state only, never from a redirect, a client flag or a form field. *Why:* anyone can open the success URL.
- Cover purchase, restore, cancel, upgrade, downgrade, renewal failure and grace, refund, trial, and one person paying on two platforms.
- Billing fails closed: a missing or mismatched key grants nothing. A downgrade never deletes data.

## Sign-in and account
- Each method works on each platform. Where a store asks for an extra sign-in option beside third-party ones, it is there.
- Deletion and export are reachable in the product and complete, with a test that fails when a new table with personal data is forgotten.

## Security and privacy
- Secrets out of the code and the client bundle. Authorisation on every endpoint, with the actor taken from the session and never from input. Input validation, rate limits, webhook signatures, CORS, CSP. No personal data in logs. Outbound requests through one guarded client. Storage bounded per account.
- A map of what personal data is collected, why, where it goes and for how long, and a privacy text that matches it.

## Web
Title, description, canonical, Open Graph, sitemap, robots, structured data, Core Web Vitals on a phone profile. For a PWA: manifest, icons, service worker, install and offline behaviour.

## Stores
Current review guidelines checked point by point, privacy manifest and labels, permission purpose strings, privacy and terms links, a reviewer account that works without email or a second factor, listing fields, a build on the test track. Depth: mobile-launch-app and app-store-set-up-account.
