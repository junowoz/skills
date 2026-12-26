# Launch details: sign-in button, builds, group purchases, offers, prices

For any iOS app. Facts are paraphrased from Apple pages. Codes such as [L1] point to the list at the end, which has the URL and the date read. "Inference" and "advice" mark our own reasoning.

## 1. Sign in with Apple button

When it is needed: an app that uses a third-party or social login for the main account must also offer a login that limits data to name and email, lets people hide their email, and does not track them for ads without consent [L2, 4.8]. Sign in with Apple is the usual way to meet this (inference). An app with account creation must also offer account deletion inside the app [L2, 5.1.1(v)].

Checklist from Apple's design guidelines [L1]:

**Placement**
- [ ] The Apple button is at least as large as the other sign-in buttons.
- [ ] People see it without scrolling.
- [ ] The screen says why an account is worth it.

**Button**
- [ ] Use the system button when you can: approved look, right proportions, translated title, VoiceOver label. In Expo it is `AppleAuthenticationButton` from `expo-apple-authentication` [L3].
- [ ] The title is only "Sign in with Apple", "Sign up with Apple" or "Continue with Apple", and the same choice is used everywhere.
- [ ] Black on light backgrounds. White on dark backgrounds. White with outline on white or light backgrounds, never on dark or saturated ones.
- [ ] At least 140 pt wide and 30 pt high, with a clear margin of at least one tenth of the button height. The usual iOS height is 44 pt.
- [ ] The corner radius matches the other buttons. Square and capsule are both allowed.

**Custom button, only if the system one does not fit** (App Review looks at each one)
- [ ] The logo file comes from Apple Design Resources. Never draw it, crop it, add vertical padding or use the logo alone as a button.
- [ ] Logo file height equals button height. The PNG is only for 44 pt buttons; use SVG or PDF for others.
- [ ] Logo and title are both black or both white. The background stays black or white.
- [ ] The title size is about 43% of the button height (19 pt text in a 44 pt button), with at least 8% of the width free on the right.
- [ ] A logo-only button is 1:1. Change its shape with a mask, not by cropping.

**After sign-in**
- [ ] Do not ask for a password.
- [ ] Do not ask for a personal email when the person shared a private relay address. Show the relay address in the account screen.
- [ ] Ask only for data you need, and say what is required and what is optional.
- [ ] Settings show that the account uses Sign in with Apple.
- [ ] Offer to link an existing account when the shared email matches it.

## 2. Uploading builds

| Item | Fact | Source |
| --- | --- | --- |
| Tools | Xcode, Xcode Cloud, Swift Playground, `altool`, Transporter, or the App Store Connect API | [L4] |
| Role | Account Holder, Admin, App Manager or Developer | [L4] |
| Matching | Bundle ID and version number attach the build to the app and version record. The build string identifies the build, so raise it for each upload | [L4] |
| Processing | The build appears after Apple processes it, and an email follows. More than 24 hours in Processing means a problem: contact Apple | [L4][L5] |
| Tool version | iOS apps need Xcode 26 or later and the iOS 26 SDK or later | [L6] |
| Minimum system | The app must target iOS 13 or later | [L6] |
| Size | Up to 4 GB uncompressed for iOS; the executable's text sections up to 500 MB | [L7] |

`eas submit` sends the build for an Expo app; the App Store Connect API key from step 6 signs it in. A check before upload without EAS: `xcrun altool --validate-app` [L4].

What blocks a build:

| Status or cause | What to do | Source |
| --- | --- | --- |
| Invalid Binary | An upload requirement failed. Read the email, fix, raise the build number, send again | [L8] |
| Missing Compliance | The encryption answer is missing. Add the key (section 9) or answer in App Store Connect | [L8] |
| Not Available for Testing | The provisioning profile has no application identifier. Build again with the right profile | [L8] |
| Rejected by TestFlight review | That build cannot be used in TestFlight again. Send a new one | [L8] |
| Expired | A TestFlight build lasts 90 days | [L8] |
| No reason given for a listed API | A new or updated app cannot be uploaded until the privacy manifest gives an approved reason, also for third-party code | [L6] |

Ready to Submit means internal testers can have it now. External testers need TestFlight review first [L8].

## 3. Group purchases (multiseat)

What it is: one buyer pays for several seats of one auto-renewable subscription and invites people. Announced 2026-12-14 [L9].

| Fact | Source |
| --- | --- |
| Same product id. Each seat gives one person access. Up to 100 people with the buyer, who always holds the first seat. Empty seats are paid too | [L10] |
| One price per seat, or up to five tiers that get cheaper | [L9] |
| Tiers are managed only with the API. While they exist, App Store Connect cannot manage that product's prices | [L11][L12] |
| Selling seats in the app needs Xcode 27.3 and StoreKit 2 code that passes the seat count | [L9][L10] |
| The buyer can add seats in the app or in subscription settings, and reduce them only in settings, at the next renewal. The app cannot prevent a reduction | [L13] |
| Apple-hosted invitations need an Apple device and an Apple Account in the buyer's storefront. Developer-hosted ones work anywhere, but your server must report every seat and check age | [L10] |
| Offer codes do not work on group purchases; other offers do | [L10] |
| Apple Business and Apple School Manager sell multiseat only | [L14] |

**The default.** On. The news post says on unless you changed it [L9]. The help page adds that existing subscriptions start off when the app does not use StoreKit 2 or has Family Sharing on [L14]. The API page says every subscription starts enabled and that turning Family Sharing on disables it [L15]. Because these differ, open each product and read the setting.

**Risk for a flat company plan.** Apple counts one seat as one person. A plan with one price for a whole company has the wrong unit: five seats of a $49 plan cost $245 and add nothing, because the backend reads one fixed limit. Expect refunds and bad reviews. A seat holder could also use the seat to unlock a second company if the backend accepts the `assigned` ownership type (inference: test your own code). Advice: turn it off before the products are submitted.

**Where** [L14]: App Store Connect → Apps → the app → Monetization → Subscriptions → the product → Purchase Options → Edit → "No, don't allow multiseat purchases" → Save. Repeat for every product, monthly and annual. API: `multiSeatStatus: DISABLED` on the subscription [L15].

- Turning it off on an approved product asks for a confirmation and stops new seats, but existing groups keep renewing until the buyer cancels [L14]. Off before launch is cleaner than off later.
- The sandbox always allows multiseat, whatever the setting says [L16]. Prove the setting by reading it in App Store Connect or with the API.
- Not confirmed: whether someone who bought one seat can add seats from settings, and whether Apple Business is ticked by default. Look at the screen.

**When to use it.** The price is honestly per person, each person has their own account, the backend can count, claim and release seats, and your billing library supports it. RevenueCat's support was experimental, iOS SDK only and Apple-hosted only [L17]. If customers use Android or the web, only developer-hosted invitations fit.

## 4. Win-back offers and offer codes

| | Win-back offer [L18] | Offer code [L19] |
| --- | --- | --- |
| For | People whose subscription ended | New, current or expired subscribers, as you choose |
| Set on | One product, not the group. The product must be approved first | One product; up to 10 active offers |
| Limits | 350 per product; 5 at a time per storefront | 1 million redemptions per app per quarter |
| Timing | Starts tomorrow at the earliest, runs at least 3 days | One-time codes last up to 6 months. Custom codes may have no end date |
| Can change later | Not the price, reference name or identifier | Nothing; create a new offer |
| Shows | In Manage Subscriptions and in the app by itself; on the store only if you promote it, which needs an approved subscription image | Where you share it |

One-time codes can be redeemed only when the app is on sale, and are created in batches of 500 to 25,000 [L19]. Sandbox codes exist for tests [L19].

Advice: create neither at launch. If the product has no free period by decision, use a paid discount, not a free one.

## 5. Prices

**By storefront** [L11]
- 800 price points per currency. You set one price; Apple proposes comparable prices for 175 storefronts; you can change any of them before you confirm.
- One future change can be scheduled per storefront. A second one replaces the first.
- Apple does not adjust subscription prices for tax or exchange rates. Review key countries once or twice a year (advice).
- A decrease reaches existing subscribers by itself and cannot be undone.

**Increases and consent** [L11]. Subscribers must agree when any of these is true:
- the increase is above 50% **and** above about US$5 per period (US$50 per year for annual plans);
- they already had an increase on that subscription in the last 12 months;
- their country requires consent for every increase.

Without consent the subscription ends at the end of the paid period. Otherwise Apple only sends a notice. You can keep the old price for existing subscribers. For group purchases, the total for all seats is also checked against the 50% limit.

Example: $19 to $29 is +53% and +$10, so it needs consent. $29 to $39 is +34%, so it needs only a notice, unless another rule applies. Decide the real price before launch.

## 6. Billing Grace Period

- Keeps access while Apple retries a failed payment. 3, 16 or 28 days; weekly plans get at most 6 [L20].
- **One setting for the app**, for all its subscriptions. Not per group and not per product [L20].
- Apps → the app → Subscriptions → Billing Grace Period → Set Up. Choose the days, all renewals or only paid-to-paid, and sandbox only or production and sandbox [L20].
- Order: sandbox first, test that the backend keeps access, then production. The app still has to read the renewal state [L20].
- Advice: 16 days and paid-to-paid for a product with no free trial.

## 7. Pre-orders

- New app: release date 2 to 180 days ahead. New country for a released app: 2 to 365 days [L21].
- The app must pass review first, and must be complete: what you release cannot be materially different [L21][L2, 2.3.11].
- In-app purchases cannot be pre-ordered, so a free app with subscriptions earns nothing before release [L21].
- Once the app is released in a country, pre-order is no longer possible there [L21].
- Advice: only useful with a launch date and an audience to send.

## 8. Asking for a review

- The system shows its prompt at most 3 times in 365 days per person, and people can turn it off [L22][L23]. A call may show nothing, so never promise it in the interface.
- Ask after a real win: a finished task, more than once, at a natural pause. Apple's sample waits for four completed tasks, two seconds of calm and a new app version [L22].
- Not at first launch, not in onboarding, not in the middle of a task, not from a button [L22][L23].
- Leave at least a week or two between requests [L23].
- For a "Rate this app" button, open the store page with `?action=write-review` instead [L22].

## 9. Encryption key in Info.plist

- `ITSAppUsesNonExemptEncryption` = NO when the app and its libraries use no encryption or only exempt encryption. HTTPS through the system is normally exempt; proprietary encryption is not [L24].
- Without the key, App Store Connect asks the questions again for every new version [L25].
- Expo: `ios.config.usesNonExemptEncryption: false` in the app config.
- With YES, Apple reviews your documents and gives a code for `ITSEncryptionExportComplianceCode` [L24].
- Exempt encryption can still require a yearly self-classification report to the US government [L24]. This is a legal question: tell the owner, do not decide it.
- Check a built file: `unzip -p App.ipa 'Payload/*.app/Info.plist' | plutil -p - | grep Encryption` (tested 2026-12-23 on a small sample file).

## 10. Small Business Program timing

- 15% commission. For developers new to the store, or with up to US$1 million in proceeds in the last calendar year, associated accounts included [L26].
- Not automatic. The Account Holder enrolls after accepting the Paid Apps agreement and lists associated accounts [L26].
- Associated means more than 50% ownership **or** final decision power, in either direction [L26].
- The rate starts **15 days after the end of the fiscal month in which Apple approves you**. Apple's example: approved February 10, 2022, new rate from March 14, 2022 [L26]. Apple's fiscal months are not calendar months.
- Sales before that date pay the standard rate (inference). Enroll as soon as the agreement is Active.
- Above US$1 million in the current year, the standard rate applies to later sales [L26].

## 11. Age rating: Shared Location

- Two items joined the questionnaire on 2026-11-19: Shared Location, and Dating and Relationships. Required with the next update or rating change, and for all apps by 2027-01-12 [L27].
- Shared Location is letting another person or group see a real-world location, live or not, precise or approximate [L28].
- It stays 4+ in the general table, and is A16 in Brazil [L27][L28].
- Apple does not say whether a place stamped on a photo or report counts. The definition is broad, so Yes is the careful answer (inference).

## Sources

Read 2026-12-23 unless the line says otherwise.

- [L1] https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple
- [L2] https://developer.apple.com/app-store/review/guidelines/
- [L3] https://docs.expo.dev/versions/latest/sdk/apple-authentication/
- [L4] https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds
- [L5] https://developer.apple.com/help/app-store-connect/manage-builds/view-builds-and-metadata
- [L6] https://developer.apple.com/support/upcoming-requirements/
- [L7] https://developer.apple.com/help/app-store-connect/reference/app-uploads/maximum-build-file-sizes/
- [L8] https://developer.apple.com/help/app-store-connect/reference/app-uploads/app-build-statuses/
- [L9] https://developer.apple.com/news/scale-subscriptions-with-group-purchases
- [L10] https://developer.apple.com/documentation/storekit/supporting-multiseat-purchases-in-your-app
- [L11] https://developer.apple.com/help/app-store-connect/manage-subscriptions/manage-pricing-for-auto-renewable-subscriptions
- [L12] https://developer.apple.com/documentation/appstoreconnectapi/subscription-price-points-and-subscription-prices
- [L13] https://developer.apple.com/documentation/storekit/managing-the-life-cycle-of-multiseat-subscriptions
- [L14] https://developer.apple.com/help/app-store-connect/manage-subscriptions/manage-purchase-options-for-auto-renewable-subscriptions/
- [L15] https://developer.apple.com/documentation/appstoreconnectapi/configuring-multi-seat-subscriptions-for-organizations
- [L16] https://developer.apple.com/documentation/storekit/testing-multiseat-subscriptions
- [L17] https://www.revenuecat.com/docs/subscription-guidance/apple-multiseat-subscriptions (read 2026-12-22; changes fast)
- [L18] https://developer.apple.com/help/app-store-connect/manage-subscriptions/set-up-win-back-offers/
- [L19] https://developer.apple.com/help/app-store-connect/manage-subscriptions/set-up-subscription-offer-codes/
- [L20] https://developer.apple.com/help/app-store-connect/manage-subscriptions/enable-billing-grace-period-for-auto-renewable-subscriptions/
- [L21] https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/publish-for-pre-order/
- [L22] https://developer.apple.com/documentation/storekit/requesting-app-store-reviews
- [L23] https://developer.apple.com/design/human-interface-guidelines/ratings-and-reviews
- [L24] https://developer.apple.com/documentation/security/complying-with-encryption-export-regulations
- [L25] https://developer.apple.com/documentation/bundleresources/information-property-list/itsappusesnonexemptencryption
- [L26] https://developer.apple.com/app-store/small-business-program/
- [L27] https://developer.apple.com/help/app-store-connect/release-notes
- [L28] https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions
