---
name: app-store-set-up-account
description: "Walk an owner through every Apple account and App Store Connect step needed to sell an iOS app, with the exact value and the reason for each field: agreement, bank, tax form, EU trader status, Small Business Program, App ID, Sign in with Apple, app record, API key, age rating, encryption, pricing, app privacy, accessibility, subscriptions, screenshots and store assets, builds, review notes, TestFlight. Use it when someone is in developer.apple.com or App Store Connect and asks what to fill in, or says 'set up Apple', 'App ID', 'capabilities', 'W-9', 'age rating', 'app privacy', 'screenshot sizes', 'o que coloco aqui', 'ficha do app', 'classificação etária' or 'qué pongo aquí'. The work in the app's code belongs to mobile-launch-app."
license: MIT
metadata:
  author: junowoz
  summary: "Sets up an Apple Developer account, agreements, tax and signing"
---

# Set up the App Store account

The owner types every password, code, bank number and tax id, and accepts every agreement. You give the value for each field and the reason. Never ask for a secret in chat; a `.p8` key goes to the password manager and the owner types it where it is needed. *Why:* chats are stored and copied, and an agreement binds a person, so only that person can accept it.

**Two sources for every value.** (1) The company record the owner keeps: legal name, entity type, tax classification, address, phone, emails. (2) The app's config (`app.config.ts` or the Xcode project): bundle id, `usesAppleSignIn`, `associatedDomains`, plugins, `privacyManifests`, `usesNonExemptEncryption`. For the store pages, take the answers from the real code and data flows, never from what a similar app would do. Write "check" where the code does not settle it. Start from `examples/value-sheet.md` and keep the filled copy private, outside any public repository.

When the owner sends a screen recording, extract one frame every 3 s (`ffmpeg -i in.mov -vf fps=1/3,scale=1400:-1 f%03d.png`), list every field, option and limit per page, then answer from that list. Fields change between Apple releases.

Read the detail, with sources and dates, when you reach the step:
- `references/store-assets.md`: screenshots, header and search images, previews, icon, custom pages, App Clips (step 8).
- `references/launch-details.md`: sign-in button, uploads, group purchases, offers, prices, grace period, pre-orders, review prompt, encryption, program timing (steps 2, 4, 6, 8).

This is not tax or legal advice. Where a classification is not certain, the owner asks their accountant.

## Order

Two places: **developer.apple.com** (technical identity) and **App Store Connect** (store record, money, TestFlight, review). Agreement and money first, because they take 1 to 3 days. App ID before the app record.

### 1. Business (App Store Connect → Business)
1. **Paid Apps agreement**: the Account Holder accepts it.
2. **Bank account**: "Same as legal entity" checked; holder name exactly as the bank shows it.
   - The search lists many rows for one bank. Pick the row whose **routing number equals the one your bank shows**. Name and city do not decide it. *Why:* online banks use partner banks, so several rows look right and only one receives the money.
   - In the US, the routing number has 9 digits and names the bank; the account number is yours.
   - An account inside a payment platform has its own details, with your company as holder. Never use the platform's top-up details: their beneficiary is the platform.
3. **Tax form**: a company formed in the US is normally a US person, also with foreign members, and files a **W-9**, not a W-8. Type follows its tax classification (an LLC with several members and no election is usually a partnership). TIN is the EIN, not a personal number. It cannot be edited after Send. Companies elsewhere follow the form Apple shows for their country.
4. **EU Digital Services Act**: a company that sells subscriptions is normally a **trader**. Address, phone and email appear on EU store pages, so use business ones. Apple checks phone and email with a code; arrange who receives it.
5. Bank "Processing" takes up to 24 h; the agreement turns Active after it.

### 2. Small Business Program (15% commission)
Enroll at developer.apple.com/app-store/small-business-program as Account Holder, as soon as the agreement is Active. *Why early:* the lower rate starts only 15 days after the end of the fiscal month in which Apple approves you, so enrolling in launch week means the first sales pay the standard rate. Answer the associated-account questions from who owns **more than** 50% or has the final say.

### 3. App ID (Certificates, Identifiers & Profiles → Identifiers → +)
- Description: the product name. Bundle ID: **Explicit**, exactly the one in the code.
- Capabilities: tick only what the code uses, because each extra one is something to justify in review.
  - Associated Domains if `associatedDomains` is set. In-App Purchase if there are subscriptions.
  - Push Notifications if push tokens are used. Leave **Broadcast** off (it is for mass live updates).
  - Sign In with Apple if the app uses it: Configure → **Enable as a primary App ID**. "No Primary App ID is available" is normal for a first app. Server-to-server endpoint: the backend route for Apple's account events, such as `https://app.example.com/api/auth/apple/notifications`.
  - iCloud only if the app syncs to the person's iCloud.
- **Profiles and certificates: create none** when a build service such as EAS manages them. A "Developer ID Application" certificate is for Mac apps outside the store.

### 4. Sign in with Apple, the rest
1. **Services ID**, only if the web app offers it: `<bundle id>.web`, primary App ID = the app, domain = the web host, return URL = the OAuth callback.
2. **Key**: Keys → + → Sign in with Apple → the primary App ID. The `.p8` downloads once. The backend needs it for the client secret and to revoke tokens when an account is deleted (guideline 5.1.1(v)).
3. **Email sources**: register the sending domain and address, and pass SPF. Without it, mail to people who hid their email is dropped, and nobody sees an error.
4. **Button**: check the sign-in screen against `references/launch-details.md`, section 1.

### 5. App record (Apps → + → New app)
- Platforms: **iOS** only for an iPhone app (iPad is part of iOS).
- Company name: the seller shown (first app only). Name: up to 30 characters. Primary language: the main market's.
- Bundle ID from step 3. **SKU**: internal, never shown, never editable, such as `<product>-ios`.
- The numeric **Apple ID** is in the URL. Put it in the submit config now, and in public store links only at launch. Set the app version to `1.0.0` to match the store's "1.0".

### 6. API key and the first build
Users and Access → Integrations → App Store Connect API → +. Role **App Manager**, not Admin: it can upload and submit, and a leaked key does less harm. The `.p8` downloads once; note Key ID and Issuer ID. What can block a build: `references/launch-details.md`, section 2.

### 7. Associated domains file
Set the Team ID where the backend builds `apple-app-site-association`. Empty, the file answers 404 and links open the browser. Check after deploy.

### 8. Store pages, in this order
- **App Information**: subtitle up to 30; category; content rights; licence (Apple's standard one unless there is a reason, and the terms mention it).
- **Age rating**: answer from the code. **Shared Location** covers showing a person's real place to someone else. Yes keeps 4+ in most countries but sets A16 in Brazil: tell the owner before you answer. Do not mark medical topics for a non-medical app.
- **Encryption**: HTTPS only → `ITSAppUsesNonExemptEncryption = NO`.
- **App Compliance**: trader status from step 1. Mainland China has extra requirements; exclude it in Availability unless it is a market.
- **Pricing and Availability**: the app is Free when the money comes from subscriptions. Untick Macs and Vision Pro unless tested.
- **App Privacy**: policy URL; only the data types the code really sends, linked to the person when tied to an account, with the real purpose. Tracking = No unless there is an ad or attribution SDK. Keep it equal to `privacyManifests` and the policy. Voice sent for transcription is "Audio Data".
- **Accessibility**: declare only what was verified on a device. Declaring nothing is allowed; a false claim is not.
- **Subscriptions**: one group; ids exactly as in code; a paywall screenshot for review; the server notifications URL (your backend or billing service, production and sandbox). Turn **Streamlined purchasing** off when a subscription must belong to a signed-in account.
  - **Prices**: decide before creating products; a large increase later needs each subscriber's consent.
  - **Group purchases**: open every product and read the setting; it is normally on. For a flat company plan, turn it off.
  - **Billing Grace Period**: one setting for the whole app. Sandbox first.
  - Offer codes and win-back offers come after launch.
- **Version page**: promotional text up to 170, description up to 4000, keywords up to 100 characters, comma-separated without spaces and without words already in the name; support and marketing URLs that answer 200; copyright; review notes with a demo account that has an active plan and sample data, and where account deletion is. Manual release for the first version.
  - **Screenshots**: from the production build, no alpha, no prices, **1320×2868 and 1206×2622**. iPad only if the app supports it.
- **TestFlight**: internal group first, then the sandbox purchase. A build expires after 90 days.

## Good and bad answers

| The owner asks | Bad | Good |
|---|---|---|
| "Which capabilities do I tick?" | "The usual ones: push, iCloud, sign-in" | "Push (your code registers a token) and In-App Purchase. Not iCloud: nothing in the code uses it" |
| "Do we collect location?" | "Most apps like this say yes" | "Yes, precise, linked to the person: `report.ts` sends it with each photo. Purpose: app functionality" |
| "What is the routing number?" | A number found on the web for that bank | "Copy the one your bank shows, then pick the row with the same number" |

## Common mistakes
- The wrong bank row; a W-8 for a US company; a personal tax number instead of the EIN.
- A typo in the Bundle ID; a wildcard App ID; capabilities "just in case"; profiles made by hand.
- Email sources forgotten. App version 0.x while the store shows 1.0. Empty Team ID.
- Privacy or accessibility claims the code does not back.
- Group purchases left on for a flat company plan: a buyer can pay the company price once per person. A sandbox test cannot prove it is off.
- One screenshot size; a PNG with alpha; a price inside a screenshot.
- Launching cheap with a plan to raise the price by more than half later.
- A home-made Apple button, or one smaller than the others. Asking for a review from a button or at first launch.

## Keep it current
After each step done with an owner, add what was new: field, value type, reason. App-specific values go in the owner's private sheet, never here. Keep the source and the date next to each fact, and read the page again when a fact is older than three months.
