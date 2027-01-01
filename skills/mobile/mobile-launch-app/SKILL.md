---
name: mobile-launch-app
description: "Take an iOS and Android app from code to store release (Expo and React Native first, native Swift where it applies): store rules, design, payments per platform, sign-in, privacy, release-build tests, TestFlight and Play tracks, submission, and the list of what only the owner can do. Use it when someone says 'new mobile app', 'ship the app', 'release to the App Store', 'TestFlight', 'Play Store', 'submit the app', 'store review', 'crea la app móvil', 'publica la app', 'publicar na App Store', 'subir para a Play Store' or 'lançar o app'. For Apple account fields use app-store-set-up-account. For a web project use code-prepare-launch."
license: MIT
metadata:
  author: junowoz
  summary: "Takes an app from build to release"
---

# Launch a mobile app

This skill sets the order and the limits. Narrower skills do the detailed work; when one is not installed, do that part by hand with the rules here. Read the project's own instruction file first and follow it over this skill. When the project is more than a mobile app, run `code-prepare-launch` and use this for the mobile parts.

## 0. Context block

Fill this in from the repository (app config, `eas.json`, manifests, docs). Ask the owner only for what the files cannot tell you, in one message, and keep working while you wait.

```
App:               name, and what it does in one sentence
Stack:             Expo SDK and React Native version, or native Swift; backend; router
Platforms:         iOS / Android / web export or PWA; only the ones that exist or are asked for
Bundle ids:        iOS bundle id, Android package name (public; renaming later is costly)
Accounts:          Apple Developer (individual or organization, approved or pending)
                   Google Play Console (personal or organization)
                   build service, payment provider, web payment provider
Payment model:     free / one-time / subscription; plans and intervals; trial or none
Sign-in:           email, Apple, Google, other; who can create an account
Personal data:     what the app collects, and every third party it goes to (AI included)
Storefronts:       countries at launch (this changes what guideline 3.1.1 allows)
Owner supplies:    keys, agreements, review answers, demo account, the submit press
Out of scope:      what must not be touched
```

A platform the app does not have is out of scope. Write "not applicable" in the report.

## 1. Rules of the pass

- Never state a store rule, deadline or fee from memory. Start from `references/store-snapshot-2026-12.md`, then read the live page it cites. If they differ, the live page wins and you note the change. *Why:* these rules change several times a year, and an old one costs a rejection.
- Keep one subscription model on the server. Access comes only from verified provider state (signed webhook or server validation), never from a flag in the client. *Why:* anyone can change a client flag.
- A screen is done when it works in a **release build** on each platform, not in a dev client.
- Measure before and after. "Fixed" needs a test, a screenshot or a log line.
- Status words are exact: planned, in progress, implemented, verified, blocked.

| Bad report | Good report |
|---|---|
| "Purchases work" | "Implemented. Sandbox purchase and restore verified on a TestFlight build; Android not verified, no license tester yet" |

## 2. Safety

- Nothing is submitted, published, released, priced, cancelled, expired, revoked or deleted in a store console, build service or payment provider without the owner's explicit yes. One yes covers one action, because most of these cannot be undone.
- Dry run first. A command that writes runs in plan mode, the owner sees the output, then the real command runs.
- The owner signs in and types passwords and codes. Never hand an agent an Apple ID password, a two-factor code, browser cookies or a message database.
- API keys (`.p8`, Play service account JSON, provider secrets) stay outside every repository: keychain, build service or provider secret store. Only public keys go in `EXPO_PUBLIC_*`, because those values ship inside the app.
- Unofficial command-line tools: check telemetry and turn it off before the first command, pin the version, and read the diff before an update.

## 3. Order of work

| Stage | Work | Own skill, when installed |
|---|---|---|
| A. Context | Section 0, environment table started, accounts checked | |
| B. Store rules | Snapshot, live pages, review audit of the plan, before the first build | `app-store-set-up-account` for account fields |
| C. Design | Screens, layout, platform conventions | `design-fix-layout`, `design-polish-screen` |
| D. Build | Features, native code, motion | `motion-animate-ui` |
| E. Copy and access | Every string and every screen reader path | `writing-remove-ai-tone` |
| F. Money, sign-in, privacy | Sections 5 to 7 | `product-design-paywall` |
| G. Test | Section 9, on release builds | `design-test-screen` for a web export |
| H. Store operations | `references/app-store-connect-tasks.md`; Play by hand | |
| I. Release and handoff | Section 10, `references/owner-handoff.md` | `agents-close-session` |

Store rules come before building, because a payment or sign-in rule found late means rebuilding screens. Run read-only audits in parallel. Give each delegated agent its goal, its files, what it must not touch, how to verify and the report shape.

## 4. Design, motion, copy, access

- Follow each platform. iOS: system sheets, back swipe, system type sizes. Android: system back and its own navigation. Same business behavior on both.
- Motion runs on the UI thread and follows the finger; judge it on a release build, because a dev build drops frames that users never see.
- Prefer a native module over a hand-edited native folder that prebuild overwrites.
- An iOS screen never names Google or Android, and the reverse. Reviewers reject it.
- Label icon buttons and images, check focus order, support the largest system text, keep 44 pt targets (48 dp on Android) and honor reduced motion.

## 5. Payments, by platform

- iOS: In-App Purchase through StoreKit or a provider. Android: Google Play Billing through the same provider. Web: the web provider, only on the web, with a signed and idempotent webhook.
- A person who paid on one platform has access on every platform. A company has one paying provider at a time; a second purchase is refused or refunded with a clear message.
- Guideline 3.1.1: digital features unlocked in the app use In-App Purchase. On the US storefront only, a link to a web purchase needs no entitlement. Gate it by storefront, keep it off by default behind a build flag, never a remote switch, and keep In-App Purchase on the same screen. Read the live guideline and commission status before turning it on; both were changing in late 2026.
- Google Play: no link to outside payment unless the app is enrolled in the program that allows it, which adds fee reporting.
- Paywall: price string from the store, period, auto-renewal, what the person gets, Restore purchases, Terms and Privacy links. No price typed in code.
- Cover purchase, restore, upgrade, downgrade, failed renewal and grace period, refund, cancellation, and one person on two platforms.

## 6. Sign-in and account

- Guideline 4.8: where Google or Facebook sign-in creates the main account on iOS, offer Sign in with Apple too. If Apple is not configured, hide the others on iOS.
- Deletion is inside the app (both stores) and at a public web URL (Play). Delete every table that holds the person's data, revoke the Apple token, and say that a store subscription is not cancelled by it, with a link to manage it.
- Review gets a demo account with seeded data that needs no email check or second factor, and a running backend.

## 7. Privacy

- Purpose strings say exactly what the app does with the camera, microphone, photos or location. Ask at first use, never at launch, because a prompt without context gets refused.
- A custom screen before a system prompt has one neutral button, "Continue". No "Not now", no "Allow".
- A refused permission leaves a working path: typed address, typed text, system photo picker.
- The privacy manifest lists collected data and required-reason APIs, SDKs included. Regenerate the report from the archive.
- App Privacy and Data safety answers match what the app and every SDK send. Update them with every provider, data type or retention change.
- Before personal data goes to a third-party AI, show consent that names the provider and what is sent, stored on the account, with a way to withdraw and a path that works without AI. Every sentence on it is literally true for the code that ships.

## 8. Review audit, before the first build and each submission

- Review notes list every feature, every remote flag and how to reach the purchase screen (2.1, 2.5.19). No dormant code path that review cannot see.
- iPad: support it fully in both orientations, or turn tablet support off.
- Age rating, export compliance, EU trader status or EU excluded, Play content rating and target audience.
- Screenshots show the app in use, with no price or unverifiable claim.

## 9. Testing

- Release build: `expo run:ios --configuration Release`, a simulator build from the build service, or a release APK.
- Smallest and largest phones, light and dark, largest text, screen reader on, reduced motion on.
- Purchases: a StoreKit configuration file or test store on simulators; real sandbox testers on TestFlight and Play license testers on the internal track for the final proof.
- Stress lists and forms: long names, non-Latin text, zero and thousands of items, no network, app killed in the middle.
- Android: 16 KB page alignment of native libraries on the built bundle.

## 10. Release

1. `npx expo install --check` and `npx expo-doctor` pass.
2. Production build for each platform. A build guard fails on a non-https API URL, a missing provider key or a server secret in a public variable.
3. iOS: submit, then TestFlight **internal** testers. External testers and App Review only after the owner's yes.
4. Android: Play **internal testing** first. A new personal account must run a closed test with 12 testers for 14 days before production, so start it early.
5. Check submission health, then release, dry run first, a yes for each step. Watch crashes after each stage.

## 11. Done means

- [ ] Store rules read live, with the date in the report
- [ ] Review audit has no open blocker
- [ ] Release builds tested on each platform; purchases verified in sandbox
- [ ] Privacy manifest, App Privacy and Data safety match the code
- [ ] Only the owner's items in `references/owner-handoff.md` remain

Do not tick what you did not verify. An open box with its reason is a correct result.

**Final report**, short, in the owner's language: what changed, before and after; store rules that changed since the snapshot; decisions you took and why; what is blocked; the owner's ordered list. See `examples/final-report.md`.

## Files

- `references/store-snapshot-2026-12.md`: dated store facts with sources.
- `references/app-store-connect-tasks.md`: App Store Connect work, with an optional command-line tool.
- `references/pitfalls-expo.md`: read before building screens. Each rule cost a real project time.
- `references/owner-handoff.md`: environment table and the owner's ordered list.
