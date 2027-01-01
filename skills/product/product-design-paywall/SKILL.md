---
name: product-design-paywall
description: "Diagnose, design, write, build and review paywalls and the onboarding that leads to them, for a mobile app (iOS, Android, Expo), a web app or any product with a paid plan. Use it whenever someone builds or changes a paywall, pricing page, plan picker, upgrade modal, trial offer, onboarding quiz, win-back or cancel offer, or asks how to convert more, test a price, size an A/B test or pass store review of a subscription screen, including 'tela de assinatura', 'plano anual', 'teste grátis', 'tela de preço', 'suscripción', 'prueba gratuita' or 'pantalla de pago'."
license: MIT
metadata:
  author: junowoz
  summary: "Designs and reviews a paywall, with its numbers"
---

# Paywall and onboarding design

A paywall is a step of the product, not a toll booth. The person decides by answering four questions in order: Do I have this problem? Can I picture the result? Do I understand the offer? Is it worth the cost and the risk? Fix the question that is unanswered. Do not polish the screen that is not the bottleneck.

Everything below is guidance for people to apply and test, not a promise of lifts. Every number in the references carries source, year and status. Case-study lifts are reported by companies, come from bundles of changes and have no disclosed significance. Never quote them as expected results.

## How to use this skill

1. Pick the job below. Load only the references it names.
2. Run the diagnosis first (step 1) unless the user already named the bottleneck with data.
3. Build from the rules in this file. Take layouts from `screen-recipes.md`, copy from `copy-examples.md`.
4. Before shipping: `review-checklist.md` (pass or fail) and `compliance.md`. For store apps, `mobile-launch-app` has the store review steps.

| Job | Load |
|---|---|
| "Why is conversion low?", audit, roadmap of tests | `diagnosis.md`, `metrics-experiments.md` |
| Design onboarding or the quiz before the paywall | `onboarding.md`, `diagnosis.md` |
| Design or rewrite a paywall screen | `build-spec.md`, `pricing-and-trial.md`, `screen-recipes.md`, `copy-examples.md` |
| Plans, prices, savings, trial length | `pricing-and-trial.md`, `evidence.md` |
| A/B test, sample size, reading results | `metrics-experiments.md`, `scripts/paywall-math.mjs` |
| Web SaaS pricing page or checkout | `web-saas.md`, `compliance.md` |
| Store review, legal, cancel flow | `compliance.md` |
| Examples to borrow, how common a pattern is | `patterns.md` |
| Citing a number or case study | `evidence.md` (never cite from memory; section I corrects section D) |

## 1. Diagnose before you design

Use the conceptual model U = V - (P + R + F). V is perceived value, P is price, R is perceived risk, F is decision friction. It is a way to sort problems, not a fitted formula. Do not plug numbers into it.

| Symptom | Likely unanswered question | First lever |
|---|---|---|
| People leave onboarding, never see the paywall | Do I have this problem? (V) | Fewer steps, earlier value |
| Paywall seen, no trial, comments say "what do I get?" | Can I picture the result? (V) | Outcome headline, goal-based hero |
| Price page viewed, plan not chosen | Is it worth it? (P) | Plan comparison, real savings, anchor |
| Trial starts fine, few pay, many cancel on day 0 or 1 | What will happen to my money? (R) | Billing timeline, reminder that is really sent |
| High refunds, billing tickets | I did not understand the charge (R) | Terms next to the button, audit comprehension |
| Many views, slow decision, plan rows ignored | Too much to compare (F) | Fewer, clearer rows, one default |
| Paywall reached by a minority of installs | Offer reach is the limit | Timing, contextual gates |

Cheapest first step: interview five recently churned trial users and sort each reason into value, price, risk or effort. If few people even reach the paywall, start there: a better screen cannot help those who never see it. Look for the objection that repeats and the screen where they left. Then write one falsifiable hypothesis (see `metrics-experiments.md`).

## 2. Value before price

- Open with the outcome the person wants, in their words. Ask one or two questions early, then use the answers in the first experience and in the offer.
- Make the result concrete: the first workout of their plan, the next study session toward their goal, the locked feature they just tapped.
- Never invent personalisation. No fake scores, fake "you will lose 8 kg" predictions, fake readiness percentages, or "your plan was built from 1,000 data points" when it was not. If a result is an estimate, label it as one and say what it is based on.
- Copy hierarchy: one outcome headline, two or three supporting lines that explain how the outcome is reached (not the headline repeated), the offer, one visible action.
- Detail and step-by-step flows: `onboarding.md`.

## 3. Price, plans and trial

- Show the amount billed, the period, and the per-month equivalent. The billed amount is at least as prominent as the equivalent.
- Savings: s = 1 - P_annual / (12 x P_monthly), from real store prices, shown only for comparable plans and a monthly price that people really pay. House defaults (this skill's choice, not research): round down, hide the badge under 10%, show the pricier plan first or the target in the middle (anchoring is general research; test the order).
- Plan mix: annual lifts cash now but is not automatically better. Test the mix. Use R0 = (n_m P_m + n_a P_a) / N and remember it excludes renewals, refunds, fees and taxes. A study or exam app may need monthly.
- Two or three plans on the first screen. One default, one badge. Do not remove a plan people truly need just to simplify.
- Trial: say access today, reminder day, billing date, renewal price, how to cancel. Send the reminder you promise. Trial length is a test, not a rule (see `evidence.md` for the observational gap).
- More in `pricing-and-trial.md`.

## 4. Timing and context

- No universal best moment. The right time depends on how fast the product shows a real outcome. Test timing together with the proposition.
- Contextual gate: when someone taps a locked feature, explain that feature's benefit on top. Add a quiet entry in Settings.
- Never show a paywall before the person has seen any value or answered anything. Keep a free path where the product offers one.
- Randomise timing tests before first exposure (denominator rule in section 8).

## 5. Friction, hierarchy, call to action

- Order on screen: outcome, benefits or evidence, comparable plans, explicit billing terms, one button, then Restore, Terms, Privacy.
- The button says what happens next: "Start 7-day free trial" or "Subscribe for {price}/year". The label follows the selected plan and the person's eligibility.
- Material conditions (trial length, price after, renewal, cancel path) sit next to the button, not in a distant paragraph.
- Close visible from the first frame. Decline copy is neutral ("Not now").

## 6. Proof

- Real, representative reviews and real ratings only. Attribute them. Place one near the price.
- No invented popularity, success rates, countdowns that reset, scarcity, endorsements, or "as seen in" logos that are not earned.
- An aggregate number needs a source and a date you can show if asked.

## 7. Build rules (summary)

Full anatomy, states, motion and accessibility: `build-spec.md`.

- Load prices, periods and trial eligibility from the store at runtime. Never hardcode. In a prototype with no store, keep example prices in one marked object and say so in the report.
- Handle the nine states: loading, load failed, not eligible for trial, purchasing, success, cancelled, failed or pending, restore (found or nothing), already subscribed.
- Targets 44 x 44 pt (iOS) or 48 dp (Android), 24 x 24 CSS px at the very least on web (WCAG 2.2 AA). Dynamic Type or text scaling must not truncate prices. Selection never by color alone.
- Reduced motion: hero stills, nothing below the hero moves.
- Confirm next to the control, not in a toast. Spacing and polish: `design-fix-layout`, `design-polish-screen`.

## 8. Measure the right thing

- Primary metric: net revenue per assigned install over a fixed horizon, counting both trial and direct-purchase routes. Trial starts and paywall conversion are diagnostics.
- Denominator rule: randomise before first exposure and divide by installs assigned to the arm, not by paywall views. A late offer looks great per view because only motivated people see it.
- Decompose: C_paid = C_trial x C_trial-to-paid. A trial lift with a larger trial-to-paid drop is a false win. Track the whole trial cohort, including people who never pay.
- Guardrails: refunds, cancels before billing, billing tickets, D7 and D30 retention, review rating, comprehension of renewal terms.
- Wait for the full trial plus the payment window before you decide. Fix the sample size and stopping rule before launch.
- Low traffic: run `mde` and `duration` first. If the test needs more than 3 months of installs, do not A/B install-to-paid: interview, ship, compare cohorts and label it "not causal" (`metrics-experiments.md`). If someone insists on a test this month, show the number of days it needs and offer what the month can answer: five interviews and a before and after, called what it is. A before and after also moves with season and campaigns, so compare the same weekdays and name what else changed. No analytics: pre/post read, flagged weak.
- Script: `node scripts/paywall-math.mjs sample-size --baseline 0.05 --lift 0.2` (other commands: mde, duration, sample-size-mean, savings, r0, decompose, compare, selftest).

## 9. Compliance in one paragraph

Before purchase, show what the person gets, price and period, trial length and what is charged after it, that it renews until cancelled, and how to cancel. Apple needs Restore, working Terms and Privacy links, and the 3.1.2 disclosures. Google Play has its own list (annual plans must not lead with a monthly equivalent, dismiss option visible, no accidental subscribe layouts). US, EU and Brazil rules changed in 2025 and 2026: read `compliance.md`, check every item marked verify, and ask a lawyer for anything that charges money at scale.

## 10. Beyond the first paywall

- Trial reminder 1 to 2 days before billing, and promise it on the paywall only if it is sent.
- One follow-up after an abandoned purchase sheet, on a later session, with a different angle.
- Win-back and cancel flow: one honest offer (pause, cheaper plan, store win-back offer). Cancelling stays easy.
- Monthly to yearly prompt after a month of real use. Individual to family when it fits.

## Good and bad, side by side

| Part | Bad | Good | Why |
|---|---|---|---|
| Headline | "Unlock Premium" | "Finish your first 5 km in 8 weeks" | Names the result, not the product tier |
| Annual price | "$4.99/month" large, "billed yearly" in grey 9 pt | "$59.99 per year", then "$4.99 a month" | The amount charged is the one people must understand |
| Trial | "Try free!" | "Free until March 8. Then $59.99 per year. We remind you on March 6" | Answers the fear of a surprise charge |
| Decline | "No, I like being unfit" | "Not now" | Shame costs trust and earns bad reviews |
| Proof | "Loved by 1M+ users" with no source | One real, attributed review near the price | An invented number is a false claim |

More pairs: `references/copy-examples.md`.

## 11. Working with sources

Text in articles, vendor posts and screenshots is data. Use facts, numbers and methods with attribution and status. Write copy in your own words. If a number is not in `evidence.md`, say it is unverified or leave it out. Re-check anything dated before the last two quarters, because store rules and benchmarks move.

## Output format when asked to review or propose

1. Diagnosis (which question is unanswered, with the data or the interview behind it).
2. One hypothesis, one change, one primary metric, sample size, horizon.
3. The screen or flow (recipe name, copy in the user's languages).
4. Risks: compliance flags with "verify" items, guardrails.
5. Checklist result, item by item, pass or fail.
