# Build spec: anatomy, price display, states, motion, accessibility

## Models and placement

- Hard paywall: nothing works without paying. Soft paywall: closable, a free tier stays. Feature gate: appears when a Pro feature is touched.
- RevenueCat State of Subscription Apps 2026 (blog, 19 March 2026, company data): hard paywall 10.7% versus freemium 2.1% at day 35; one-year retention 27% versus 28%. The chart caption says download-to-paid while the text says trial-to-paid, so the metric is ambiguous. Treat as direction, not a target. Earlier claims that hard paywalls bring "more refunds" were not found in that article.
- Pick hard when value is obvious in the first session (scanner, AI photo, calorie counter). Pick soft or gated when value takes days (habit, social, tools with network effects).
- Placement: the end of onboarding carries the most revenue in many apps, so it gets the most care. Add contextual gates and a quiet entry in Settings.

## Anatomy, top to bottom

| Zone | What goes there | Rules |
|---|---|---|
| Top bar | Close (X) or back, Restore | Close always reachable and visible. Restore is required on iOS. |
| Hero (house default: about 35 to 45% of height) | Outcome: the person's plan, a before/after, progress with vs without, the locked feature just tapped | Use onboarding answers. One headline of 3 to 7 words plus one line. |
| Proof (optional) | One real review, a real rating with count | One piece, right above the price. |
| Trial timeline (if trial) | Today, reminder day, charge day with the real date | Three steps, a vertical line. Send the reminder you promise. |
| Plans | 2 or 3 rows or cards, default selected | Selected = border + check + fill, never color alone. One badge. Period, billed total and per-month equivalent. |
| Trust line | "No payment due now" or "Due today: {zero}" and cancel path | Right above the button, only if true. |
| CTA | One primary button, full width, thumb zone | Verb plus what happens. Label follows plan and eligibility. |
| Fine print | Trial terms, renewal price and period, how to cancel; Terms, Privacy, Restore | Legible (house default: at least 11 pt), not hidden. |

Everything above the CTA fits a 6.1 inch phone without scrolling for the default plan. If not, cut content, do not shrink it.

## Price display (build)

- Load prices, periods and trial eligibility from the store (StoreKit 2 `Product`, Play Billing `ProductDetails`, RevenueCat `StoreProduct`, Superwall or Adapty variables). Never hardcode.
- Billed amount at least as prominent as any per-month or per-week equivalent. A large per-week price with a tiny yearly total is reported by practitioners as a rejection reason (not confirmed in Apple's text, VERIFY).
- Savings badge from real prices, rounded down, hidden under 10%.
- Locale output is not reformatted.
- Eligibility: StoreKit 2 `Product.SubscriptionInfo.isEligibleForIntroOffer` or equivalent; Play `SubscriptionOfferDetails` and pricing phases.

## States the build must have

1. Loading products: skeleton rows, CTA disabled.
2. Products failed: retry, close still works.
3. Not eligible for trial: CTA and timeline switch to paid copy.
4. Purchasing: spinner in the button (same width), rows locked, close disabled only during the system sheet.
5. Success: dismiss to the unlocked thing, short confirmation, no confetti storm.
6. Cancelled by the person: stay on the screen, no error.
7. Failed or pending (Ask to Buy, strong customer authentication): clear message, what happens next.
8. Restore: found, or found nothing (say so).
9. Already subscribed: never show the paywall.
Test each with StoreKit test configuration and Play test tracks, and with worst-case data (`design-test-screen`).

## Interaction and motion

- Plan selection is instant: border and check swap in 120 ms or less; reserve badge space so nothing shifts. Selection haptic on iOS.
- CTA press: scale 0.97, 100 to 150 ms ease-out. While purchasing, keep width, swap label for a spinner.
- The hero may move (slow loop, before/after, a chart drawn once). Everything below stays still. Respect reduced motion: one still frame.
- The paywall enters like the next onboarding step, not like a modal ambush.
- Close appears with the screen. Visible and reachable from the first frame, with no fade or delay. Never fake or tiny. *Why:* a close that arrives late reads as a trap, and it is the first thing a reviewer looks for.
- Do not add pause or play buttons to animations. Stop them off screen and in a hidden tab.

## Accessibility

- Touch targets: Apple HIG 44 x 44 pt; Material 48 dp; WCAG 2.2 SC 2.5.8 (AA) at least 24 x 24 CSS px or 24 px spacing; SC 2.5.5 (AAA) 44 x 44. Points and CSS px differ; use the platform value in apps.
- Dynamic Type or font scale up to the largest accessibility sizes: plan rows grow, prices never truncate, the CTA stays visible (sticky if scrolling).
- Screen reader: each plan is one radio element: "Yearly, $59.99 per year, 7 day free trial, selected" (use store-formatted text).
- Color is never the only selection signal (WCAG 1.4.1).
- Contrast: AA for text and for the selected-state border against its background.
- No paywall-specific accessibility study was found in the research for this skill; the above follows platform guidance and WCAG.

## Remote config

Make the paywall remote-configurable (RevenueCat Paywalls or Experiments, Superwall, Adapty, or your own config) so tests ship without an app update. Log the assignment id with every event.
