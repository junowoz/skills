# Price, plans, trial, timing, friction, call to action, proof

Evidence statuses: CONFIRMED (read at source), COMPANY (reported by the company, no method), CONTESTED, NOT FOUND. Numbers and dates are in `evidence.md`.

## 1. Price perception

People judge a price against something: other plans on the screen, a past subscription, an alternative. Tversky and Kahneman (1974, Science 185(4157), 1124-1131) showed that reference values shift estimates; the paper uses this loosely for plan comparison. It is a reason to design the comparison, not proof that any anchor works.

Rules:
- Show the real annual charge, the billing period and the monthly equivalent. The billed amount is at least as prominent as the equivalent. Google Play adds: an annual plan must not lead with its monthly equivalent (verify current wording).
- Savings formula: s = 1 - P_annual / (12 x P_monthly). Example with hypothetical prices: monthly 9.99, annual 59.99. 12 x 9.99 = 119.88. s = 1 - 59.99 / 119.88 = 0.4996, so show "Save 49%" (round down). Run `node scripts/paywall-math.mjs savings --monthly 9.99 --annual 59.99`.
- Valid only if both plans give the same benefits and the monthly price is a price people really pay. Do not invent a crossed-out price that nobody paid.
- House defaults (this skill's choice, not research): hide the badge under 10%, round savings down.
- Anchoring order: showing the more expensive plan first, or the target plan in the middle, is a common house default. Anchoring is documented in general (Tversky and Kahneman 1974); no test of plan order is cited here. Test it. A family, bundle or lifetime plan can serve as an anchor, but only if it is a real product people can buy.
- Prices render as the store gives them. No reformatting of locale output.

## 2. Plan architecture and mix

Annual share raises cash at purchase but may exclude people who cannot pay upfront. Seasonal users (exam prep, tax season, travel) may be better served by monthly. Do not assume annual buyers are better customers: RevenueCat reports (2026, company data) that about 72% of annual subscribers cancelled in year one versus about 56% the year before, and 35% of annual cancellations came in the first month. Treat annual as a bet on retention, not a sure thing.

Upfront gross revenue per install:

R0 = (n_m P_m + n_a P_a) / N

- N: new installs in the arm (assigned, not just those who saw the paywall).
- n_m, n_a: first purchases of monthly and annual in the arm.
- P_m, P_a: prices actually charged.
- R0 excludes renewals, refunds, platform fees and taxes. It is not lifetime value. Use it only as an early read next to net revenue at the horizon.

Worked example (hypothetical): N = 1000, n_m = 30 at 9.99, n_a = 20 at 59.99. R0 = (299.70 + 1199.80) / 1000 = 1.4995 per install. Command: `node scripts/paywall-math.mjs r0 --nm 30 --pm 9.99 --na 20 --pa 59.99 --installs 1000`.

Plan mix test: change default, order, or annual framing; keep both plans reachable; the displayed price equals the checkout price. Measure net revenue per eligible install, plan distribution, refunds, renewals. Judge at the end of the first renewal window, not at day 7.

Two plans is the usual first screen: yearly default plus monthly or weekly. A third plan needs a reason (family, lifetime anchor, different tier). Name tiers by who they are for.

## 3. The honest trial timeline

A free trial removes the payment today but not the worry: forgetting to cancel, misreading the charge, discovering too late that the app is not for me.

Show, in the order the person lives it:
- Today: what they unlock, and "Due today: {zero amount}" when true.
- Reminder day: what you send and how (push, email). Only promise it if you send it and respect permissions.
- Billing day: the real calendar date, the price, the period.
- How to cancel, one line, without leaving the paywall to find it.

Illustration from the paper: day 0 access, day 5 reminder, day 7 billing for a 7-day trial. Dates are examples; use the person's real dates, localised.

Reassurance is a product feature. If the reminder fails, the paywall lied. Test the reminder pipeline in staging with the same permission states real people have.

Measure the whole trial cohort: trial-to-paid, cancels before billing, refunds, billing support tickets. A trial started by a confused person is not the same as one started by an interested person.

Trial length: RevenueCat 2026 reports a median trial-to-paid of 42.5% for 17 to 32 day trials versus 25.5% for trials under 4 days. This is observational (different apps and audiences), not proof that longer trials cause more payment. Test 3, 7 and 14 days on net revenue per assigned install. Also reported (2026): over half of the cancellations in 3-day trials happen on day 0 and 84% by day 1.

Trial only for eligible people. Show trial copy only when the store says the person is eligible. Otherwise switch the CTA and timeline to the paid version.

## 4. Timing and contextual offers

- Too early: a request before the value is understood. Too late: most new users never see it. Neither position wins everywhere.
- Zumba (company-reported): only 40% of users who finished onboarding met a paywall; moving the paywall earlier was one part of a broader change. Timing and proposition must be tested together.
- Test design: randomise timing before onboarding starts, count results per assigned install (see `metrics-experiments.md`), keep a free path where the product has one.
- Contextual offer: when a user hits a premium feature, the problem is already in their head. Show that feature's benefit, not a generic promotion.
- Measure: paywall reach, install-to-paid, D7 retention, net revenue per install.

## 5. Friction and hierarchy

- Choosing costs effort: mental arithmetic, inconsistent formatting, repeated claims. Remove them.
- Choice overload is not universal. Chernev, Boeckenholt and Goodman (2015, Journal of Consumer Psychology 25(2), 333-358; meta-analysis of 99 observations, N = 7,202) found the effect depends on moderators: choice set complexity, decision task difficulty, preference uncertainty, decision goal. Fewer options help some people. Removing a plan that some people really need can hurt. Status: CONFIRMED via a summary; the abstract was not read verbatim.
- Order of information: one concrete outcome; evidence and benefits; comparable plans; explicit billing terms; one button; Restore, Terms, Privacy.
- Benefit lines explain how the outcome is reached. They do not repeat the headline.
- Keep one type scale and one alignment on the screen. Inconsistent formatting reads as risk.

## 6. Call to action wording

- The button says what happens next. "Start 7-day free trial" and "Subscribe for {price}/year" are two different commitments; write the one that is true for the selected plan.
- Label follows plan and eligibility. After purchase starts, the same button shows a spinner and keeps its width.
- Put material conditions near the button: trial length, price after, renewal period, cancellation. Apple App Review Guideline 3.1.2(c) requires describing what a subscriber gets (content volume, level of service) before asking to subscribe; price, trial, renewal and cancel disclosures come from Apple's Schedule 2 of the Developer Program License Agreement (not read for this skill; verify).
- Avoid vague verbs ("Continue") when money is about to be charged, unless the next screen states the terms before the store sheet. If you use "Continue", the line above must say the price and the date.
- Decline: "Not now", "Continue with free". No guilt wording.

## 7. Proof rules

- Real, representative reviews, with the source. A real rating with its count. Real awards, with the year.
- Place one proof item near the price. Not a wall.
- Never invent popularity, success rates, countdowns, scarcity or endorsements. A number that moves with no event behind it is fake.
- If the proof is old, say the date or drop it.
- No stock photo faces posing as customers.

## 8. Brazil notes (pricing)

- Charge in BRL with the store's own price tiers; do not convert a dollar price by hand. Check that your tier points make sense in reais (round tiers are easier to read than odd converted numbers).
- Format as the store returns it (R$ 59,90 with comma). Never reformat locale output.
- In-app subscriptions are billed by the store, so Pix and boleto are not options there. They need your own web checkout (VERIFY current store rules for linking out).
- Expo with RevenueCat: the RevenueCat paywall tooling gives a fast start; a custom screen gives full control over the timeline and copy. Either way, prices and eligibility come from the store at runtime.
