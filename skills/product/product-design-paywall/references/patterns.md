# Paywall patterns

Each pattern: the mechanism, what to take, when to use it. The first ten follow a social-media carousel ("Timeless Paywalls", @AIAdsApps): observations of public screens. Status for every app example: seen in public screens, not re-verified on 2026-12-21; screens change often. Treat app names and any day counts or prices as illustrations of the mechanism, never as facts about that app today. The rest are common patterns from RevenueCat, Superwall and Adapty write-ups and from top-grossing apps. These are screens people have seen; none is proof that the pattern lifts your numbers. Test it.

## 1. Price anchor (Duolingo)
The most expensive plan first. A family plan sits on top as the best value, so the individual plan below looks smaller.
- Take: list the family, bundle or lifetime plan first.
- Use if: you sell one plan and need a second to anchor it, and the second is a real product.

## 2. Trial timeline (Headspace)
Explain the trial before the price: today you unlock, later a reminder, then the day you pay (the carousel showed a 7-day reminder and a 14-day charge; not re-checked).
- Take: a 3-step vertical timeline above the plans.
- Use if: trial starts do not turn into paying users, or refunds are high.

## 3. Paywall as the next step (Cal AI)
A short free trial framed as the way to continue. The exact billing date and "No payment due now" sit above the button.
- Take: the charge date and the zero-due line next to the CTA.
- Use if: you fear a hard paywall will scare people off.

## 4. Plan payoff (Calm)
"Your plan is ready." Then "Unlock Calm for free." The paywall closes the loop of the onboarding questions.
- Take: open with what onboarding promised, using the person's answers.
- Use if: onboarding asks questions but the paywall ignores them.

## 5. Bundle on top (Strava + Runna)
A bundle of two apps with a savings claim sits above the single annual plan.
- Take: sell two products for the same person on one paywall, bundle first.
- Use if: you own or can partner with a second app for the same user. The savings claim must be computed from real prices.

## 6. Review above the price (Flo)
One 5-star review sits right above the plans.
- Take: your best real review above the price, not on a separate screen.
- Use if: people drop off the moment they see the price.

## 7. Cut the shortest plan (Babbel)
No monthly. Only 3, 6 and 12 months, priced per month.
- Take: drop the shortest plan and show each plan as a monthly price.
- Use if: most people pick monthly and cancel after one month.
- Caution: Google Play says annual plans must not lead with a monthly equivalent, and the billed amount must stay at least as prominent. Show the total billed first. Removing a plan some people need can hurt (Chernev et al. moderators).

## 8. Outcome chart (Speak)
A chart of progress with the app versus alone.
- Take: one chart of the person's progress with and without your app.
- Use if: your feature list is not converting. The chart must reflect something you can support; no invented curves presented as data.

## 9. Tier by situation (Peloton)
App One for any workout; App+ if you own the equipment. Plans named for who they serve.
- Take: name tiers after the person's situation.
- Use if: people cannot tell which plan to pick.

## 10. Result, then a $0 receipt (Remini)
A before/after on top, "Due today: $0.00" under it.
- Take: "Due today" on the trial card; show the result the app makes.
- Use if: the value is visible. Caution: a big per-week price with a small yearly total is a display practitioners report as rejected (not confirmed in Apple's text, VERIFY; see `compliance.md`). Show the billed amount first.

## 11. Trial toggle (Flo, many utilities)
A switch "Free trial enabled" flips the selected plan between trial and no-trial. The off state must change the CTA and the fine print.
- Caution: RevenueCat reports (note dated February 2026) that Apple rejects iOS paywalls with a trial toggle, Android still allows. Vendor claim, VERIFY in review. In the driver's-license case an optional trial toggle was part of a +17.02% ARPU redesign (COMPANY, bundled with other changes).

## 12. Reminder toggle (Calm)
"Remind me 2 days before renewal" on the paywall. Only if you really send it.

## 13. Monthly / yearly segmented control (Headspace, Peloton)
Two segments above the plans with the savings under Annual. Good when each period has several tiers; otherwise plain rows are simpler.

## 14. Contextual gate
The person taps a locked feature; the hero shows that feature (a preview, the blurred result, the export they wanted). Intent is fresh, the benefit is specific.

## 15. Personalised hero from onboarding
Repeat their goal, level, schedule: "Your 12-week plan to run a 5K". Only with answers you really used.

## 16. Collapsed comparison table
"Compare all features" link opens a table. Keep it off the main screen.

## 17. Lifetime plan as anchor or upsell
A one-time price well above yearly makes yearly look reasonable and catches people who dislike subscriptions. The multiple is yours to test; no verified benchmark.

## 18. Intro price instead of free trial
"First month at a lower price". Filters trial-hoppers; fits high abuse or costly AI usage. State the price after the intro next to the button.

## 19. Transaction-abandon offer
Shown once, on a later session, after someone opened the purchase sheet and cancelled: a shorter trial, a monthly plan or a one-time discount. Never right after the close tap, never every session.

## 20. Win-back and cancel save
One honest offer (pause, cheaper plan, store win-back offer). Cancelling stays easy.

## 21. Two-step paywall (ASL Bloom, driver's-license app)
Step one shows what the person gains (outcome list). Step two shows plans. Reported inside bundled redesigns (COMPANY). Use if: a single screen has too much to read.

## 22. Billing explainer entry (Blinkist, Mimo)
A "How your free trial works" screen before the offer with today, reminder, billing day. Reported by both companies as part of improvements (COMPANY; Blinkist metric ambiguous).

## Anti-patterns
- Feature grid with 12 checkmarks as the hero
- Five plans and three badges
- Weekly price huge, yearly total in grey fine print
- Hidden or fake close button, close appearing after 10 seconds
- Guilt decline copy ("No, I prefer to stay unhealthy")
- Countdown timers that reset, fake scarcity, invented popularity
- Fabricated personal predictions or fake "analysing" screens
- Paywall before any value or question
- Hardcoded prices, trial shown to ineligible people
- Confetti and long animations after purchase
- Crossed-out price nobody ever paid


## How often top earners show each pattern (added 2026-12-26)

Source: Growth Hacking Lab, "What Pays: The Paywalls of 448 iOS Apps Making $500K+ a Month", counted in recorded flows. Status: COMPANY. This is a count of what big apps display. It does not show that a pattern works: failed apps with the same pattern were not counted (survivorship bias).

| Pattern | Apps | Share | Caution |
|---|---|---|---|
| Discount offer | 245 | 55% | One clear discount, from a price people really pay |
| Price per week or day | 168 | 38% | Billed total first; Google Play bars leading an annual plan with a monthly equivalent |
| Reviews on the paywall | 79 | 18% | Real reviews only |
| Trial timeline | 72 | 16% | Only with a reminder that is sent |
| Free-trial toggle | 70 | 16% | Reported Apple rejections since February 2026: VERIFY, avoid on iOS |
| Comparison table | 66 | 15% | Needs a real free plan; three rows are enough |
| Special-offer paywall | 48 | 11% | Once; this skill's default is a later session |
| Lifetime offer | 20 | 4% | Rare, which is not proof that it is bad |

The counts add to 768, about 1.7 patterns per app. The study says most apps use two or three; the table alone does not show it. It gives no counts for hard gate vs open door or for the post-purchase screen.

Examples named by the study (historical screens, not re-verified): Runna keeps ratings and testimonials on the paywall and plays a personal welcome after purchase; ExpressVPN uses trust badges and a money-back guarantee instead of a countdown; Facetune shows the timeline before prices, then asks for notifications, and lists unlocked tools after purchase; Flo offers 33% off after a trial starts; Meitu moves from a small banner to a full-screen offer; TV Remote is a hard gate; Claude is an open door with a stay-free option.

Post-purchase screen: a short welcome with one next step. The study claims it lowers early cancels but gives no data.

Its suggested tests, one at a time: one discount, per-week line under the annual plan, reviews on the paywall, trial timeline, three-row comparison, one second offer, hard or open door on purpose, welcome screen. Judge them on net revenue per assigned install, not on trial starts per view as the study suggests.
