# Paywall compliance

Rules change. This file is a working checklist, not legal advice. Items marked VERIFY were not confirmed at a primary source in the research (2026-12-21) or may have changed since. Before shipping, open the current Apple App Review Guidelines (3.1.2), Apple's Developer Program License Agreement Schedule 2, and Google Play's subscription policy, and run `mobile-launch-app` if it is installed. For web checkout at scale, ask a lawyer in each market.

## Both stores
- Before purchase show: subscription name, length of each period, price per period, what the person gets.
- If there is a free trial or intro price: its length, what is charged after it, and when.
- Say it renews automatically until cancelled, and how to cancel.
- The billed amount is clear and conspicuous. A calculated per-week or per-month price is never more prominent.
- Working links to Terms of Use (EULA) and Privacy Policy on the paywall and in listing metadata.
- Prices, currency and trial eligibility come from the store at runtime.
- "Free" only if the trial is really free for this person.
- Digital goods in the app use in-app purchase. Exceptions (linking to web checkout) vary by region and app type: VERIFY the current rules before linking out.

## Apple
- Restore Purchases control required.
- Guideline 3.1.2(a): ongoing value, period of at least 7 days, works on all the person's devices, no bait-and-switch. 3.1.2(c): before asking to subscribe, clearly describe what the user gets (content volume, level of service). Other disclosure items come from Schedule 2 (not read): VERIFY.
- A blocking paywall must still meet all disclosure rules.
- Trial copy only when `isEligibleForIntroOffer` (or RevenueCat eligibility) says so.
- Trial toggle on the paywall: RevenueCat reports (note dated February 2026) that Apple rejects iOS paywalls with a trial toggle; Android allows. Vendor claim, VERIFY in review; if unsure, ship without the toggle on iOS.

### Practitioner reports, not confirmed in Apple's text (VERIFY)
- A large weekly or monthly price shown over a small yearly total is commonly reported as a rejection reason. Not found in the guideline text read; Apple's Schedule 2 was not read. Keep the billed amount at least as prominent as any calculated price.
- A visible close button on a soft paywall is common practice and good design. It is a Google Play rule (below); for Apple it is a practitioner habit, not a read rule.

## Google Play (policy page footer 2026, CONFIRMED primary)
- State: offer terms, price, billing frequency, auto-renewal.
- For trials: trial length, price after the trial, that it switches to paid automatically, how to cancel before conversion.
- If content can be used without a trial, say so.
- Annual plans must not lead with a monthly equivalent price.
- An intro price must not hide the regular price.
- Dismiss option visible. No layouts that cause accidental subscribing.
- Easy online cancellation (a link to Subscription Center is acceptable).
- Full localisation of the terms.
- New rule for eligibility-based discounts (student and similar) effective 27 January 2027: read the policy before using them.
- Trial and intro terms on the paywall must match the base plan and offers in Play Console. Use `ProductDetails.SubscriptionOfferDetails` for eligibility and pricing phases.

## United States
- FTC "Click-to-Cancel" rule: vacated by the Eighth Circuit in July 2025 on procedural grounds. FTC advance notice of proposed rulemaking in March 2026 (comments closed 13 April 2026). As of May 2026 no final or proposed rule (Jones Day summary). Status after May 2026 not checked: VERIFY.
- ROSCA (2010) still enforced: clearly disclose material terms before collecting billing information, get express informed consent, provide a simple cancellation mechanism for online transactions.
- State automatic-renewal laws fill the gap (California is the best known). Some require renewal reminders and same-medium cancellation: VERIFY per state where you sell.
- Keep receipts and consent logs for web checkouts.

## European Union
- Directive (EU) 2023/2673 added Article 11a to the Consumer Rights Directive: an electronic withdrawal function ("withdraw here" button) for distance contracts concluded through an online interface. Transposition deadline 19 December 2025; applies from 19 June 2026. Practitioner notes say subscriptions are covered. National transposition is uneven (Belgium and Germany incomplete as of mid-2026). A German note cites fines up to EUR 2M or 4% of turnover. CONFIRMED via law-firm secondary sources. VERIFY national law for each market.
- Applies to checkouts and in-app flows you control. Store flows follow the store's rules.
- Also: clear total price, no pre-ticked boxes, no dark patterns (Digital Services Act and consumer law), easy cancellation.
- UK: not researched for this skill. If you sell there, look up the current subscription-contract rules with a local source before launch.

## Brazil
- Who charges matters. For store purchases (Apple, Google Play) the store bills and handles cancellation and refunds in the person's account; the consumer-law points below matter most for web checkout you run yourself. Store billing in Brazil is not Pix or boleto: those need your own web checkout (VERIFY the current store options).
- CDC art. 49: 7-day right of withdrawal for contracts made outside the premises. Commentators apply it to online courses, streaming and app licences. One source says withdrawal must be possible by the same channel used to contract. Reported limits for digital services already fully used vary by court.
- Decreto 11.034 (customer-service rules, reportedly including same-channel cancellation): year and content to be confirmed on planalto.gov.br before citing. VERIFY.
- Show price in BRL with the total charged, the period, the trial and renewal terms, and the cancel path. Portuguese copy for Brazilian users.
- LGPD: onboarding answers are personal data. Say what you collect, why, and how to delete it.

## Personal data in onboarding
- Health, finance and children's data are sensitive. Collect only what the product uses. Do not send onboarding answers to ad networks without consent.

## Review pass
Cross-check against `review-checklist.md` section "Compliance". Any VERIFY item left open is listed in the release notes for the owner.
