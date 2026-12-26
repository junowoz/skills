# Review checklist (pass or fail)

Mark each item PASS, FAIL or N/A with one line of evidence (screenshot name, value, test id). Any FAIL in sections 1, 3 or 6 blocks release. VERIFY items in `compliance.md` must be closed or listed.

## 1. Honesty and compliance (blocking)
- [ ] Billed amount, period and renewal are visible and the billed amount is at least as prominent as any per-week or per-month equivalent
- [ ] Trial length, price after the trial, charge date and how to cancel are shown near the button
- [ ] Promised reminder is really sent, tested with real permission states
- [ ] "Free" or "Due today: zero" is true for this person (eligibility from the store)
- [ ] Close is visible from the first frame; Restore present on iOS; Terms and Privacy links work
- [ ] Google Play: annual plan does not lead with a monthly equivalent; dismiss option visible; no accidental-subscribe layout
- [ ] No fake urgency, fake scarcity, invented popularity, invented personal results
- [ ] Reviews, ratings and logos are real, attributed and dated
- [ ] Market rules checked: US (ROSCA, state laws), EU (withdrawal function from 19 June 2026), Brazil (CDC art. 49), each VERIFY item closed
- [ ] Web: cancel reachable in the same channel as signup

## 2. Diagnosis and value
- [ ] A named unanswered question (value, price, risk, friction) with data or interviews behind it
- [ ] Opens with an outcome or the person's own answers, not a feature grid
- [ ] Supporting lines explain how, not repeat the headline
- [ ] Every onboarding question is used downstream
- [ ] Personalisation is true: only answers actually used

## 3. Price and plans
- [ ] Prices, periods and eligibility come from the store or billing API, localised
- [ ] Savings computed from real prices, rounded down, hidden under 10%, plans comparable
- [ ] Two or three plans, one default, one badge
- [ ] Both plans reachable; no plan removed that some people need without a test
- [ ] Displayed price equals checkout price

## 4. Layout and copy
- [ ] Order: outcome, evidence, plans, billing terms, button, links
- [ ] One primary button; label follows plan and eligibility
- [ ] Decline copy neutral
- [ ] Everything above the CTA fits 6.1 inch at default size
- [ ] Copy exists in each market language, dates and currency localised

## 5. States and build
- [ ] Nine states handled and tested: loading, load failed, not eligible, purchasing, success, cancelled, failed or pending, restore (found or nothing), already subscribed
- [ ] Plan selection under 120 ms, no layout shift
- [ ] Reduced motion honoured; nothing moves below the hero
- [ ] Targets at least 44 pt, 48 dp, or 24 CSS px at the very least on web
- [ ] Largest text size: prices never truncate, CTA reachable
- [ ] Screen reader reads each plan as one option with price, period, trial and state
- [ ] Selection not by color alone

## 6. Measurement
- [ ] Primary metric: net revenue per assigned install (or visitor) over a stated horizon
- [ ] Randomised before first exposure; stable assignment; denominator is assigned installs
- [ ] Both routes to paid counted (trial and direct)
- [ ] Trial rate and trial-to-paid reported separately for the same cohort
- [ ] Sample size computed (`scripts/paywall-math.mjs`), stopping rule and horizon written before launch
- [ ] Guardrails set: refunds, cancels before billing, billing tickets, D7 and D30, rating
- [ ] Waits for the full trial and payment window
- [ ] One change per test, or the bundle is admitted as a bundle

## 7. Evidence hygiene
- [ ] Every statistic in the doc has source, year and status
- [ ] No case-study lift quoted as an expected result
- [ ] Nothing copied from articles or competitors' screens; words are original

## Result
Score: {n} PASS, {n} FAIL, {n} N/A. Blocking FAILs: list them. Next action: one line.
