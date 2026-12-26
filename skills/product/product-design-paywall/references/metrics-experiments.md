# Metrics and experiment protocol

## 1. Pick the primary metric first

Primary: net revenue per assigned install over a fixed horizon (for example trial length plus the first renewal window). Count both routes to paid: trial and direct purchase. Net means after refunds; add platform fees and taxes if you compare plans with different fee rates.

Diagnostics (not goals): paywall reach, trial start rate, plan mix, dwell time.

## 2. Denominator rule

Randomise users before their first exposure to anything that could differ between arms (before onboarding for a timing test). Divide by installs assigned to the arm.

Why: subscribers per paywall view rewards a late offer that only motivated people reach. It ignores everyone who left before the screen. A per-view rate can rise while revenue per install falls.

Checklist: assignment id stored with the install; same person always gets the same arm (stable); eligible users only (new, right country, right platform); analysis includes people who never saw the paywall.

## 3. Trial-to-paid decomposition and false wins

C_paid = C_trial x C_trial-to-paid, where C_paid is install-to-paid.

Worked example, hypothetical, from the paper (arithmetic checked):

| Metric | A | B |
|---|---|---|
| New installs | 1,000 | 1,000 |
| Trial starts | 100 | 150 |
| Trial start rate | 10% | 15% |
| Trial-to-paid | 50% | 30% |
| Paid subscribers | 50 | 45 |
| Install-to-paid | 5.0% | 4.5% |

B has 50% more trials and 10% fewer payers. That is a false win. Run `node scripts/paywall-math.mjs compare --installs-a 1000 --trials-a 100 --paid-a 50 --installs-b 1000 --trials-b 150 --paid-b 45`.

Rules:
- Always report both terms for the same cohort after enough time has passed.
- Track the full trial cohort, including people who never pay.
- A trial started by a confused person inflates the first term and drags the second.

## 4. Guardrails

Refund rate; cancels before billing; billing support tickets; D7 and D30 retention; store rating; comprehension of renewal terms (a one-question survey after purchase: "When will you be charged next and how much?"); year-1 cancel rate for annual buyers; complaint rate. A win that breaks a guardrail is not a win.

## 5. Experiment protocol

1. Record the current funnel with exposure, trials, paid, refunds.
2. Choose one bottleneck. Write a falsifiable hypothesis and the one change.
3. Randomly assign eligible users, stable assignment.
4. Before launch fix: primary outcome, guardrails, minimum effect you care about, sample size per arm, stopping rule, horizon.
5. Run until the sample is reached and the full trial plus payment window has passed. Do not stop on the first good day.
6. Decide on the primary metric. Report guardrails. Write down what you learned about why, not only which arm won.
7. Ship, then re-check a cohort later to see if the effect holds.

Stopping rule: fixed sample size and fixed horizon. If you must peek, use a sequential method designed for it (not covered here) or treat peeks as informal.

Multiple changes: if you bundle changes you can still ship the bundle, but do not claim which part worked. Published case studies are bundles.

Segments: country, source campaign, platform, onboarding answer. Pre-register the few you will look at. Slicing after the fact makes false findings.

## 6. Sample size

Script: `node scripts/paywall-math.mjs sample-size --baseline 0.05 --lift 0.2`. No network, no dependencies.

Formula for two proportions, equal arms, two-sided test:

n per arm = ( z_(1-a/2) x sqrt(2 p̄ (1 - p̄)) + z_(power) x sqrt(p1 (1 - p1) + p2 (1 - p2)) )^2 / (p2 - p1)^2

with p1 the baseline rate, p2 = p1 x (1 + relative lift), p̄ = (p1 + p2) / 2, a = 0.05 (z = 1.960), power 0.8 (z = 0.842).

Worked example: p1 = 0.05, lift 20% so p2 = 0.06, p̄ = 0.055. Term 1: 1.960 x sqrt(2 x 0.055 x 0.945) = 1.960 x 0.3224 = 0.632. Term 2: 0.842 x sqrt(0.05 x 0.95 + 0.06 x 0.94) = 0.842 x sqrt(0.0475 + 0.0564) = 0.842 x 0.3223 = 0.2714. Sum = 0.9034, squared = 0.8161, divided by 0.01^2 = 0.0001, gives about 8,161. The hand calculation rounds z to 1.960 and 0.842; the script uses exact z values and reports 8,158.

Installs per arm, alpha 0.05 two-sided, power 80%, computed with the script:

| Baseline install-to-paid | +10% relative | +20% relative | +50% relative |
|---|---|---|---|
| 2% | 80,682 | 21,109 | 3,826 |
| 5% | 31,234 | 8,158 | 1,471 |
| 10% | 14,751 | 3,841 | 686 |

Read it: small apps cannot detect small lifts on install-to-paid. Options: test bigger changes, test a higher-volume intermediate metric (paywall reach, trial start) as a diagnostic only, or pool a longer period. Do not declare a winner from 200 installs.

Revenue per install is a mean with many zeros and a long tail. Use `sample-size-mean --sd <your sd> --delta <smallest difference in currency>`; take the sd from your own past cohort. Formula: n per arm = 2 (z_(1-a/2) + z_power)^2 sd^2 / delta^2. For heavy tails, consider bootstrap intervals or a test on paid rate plus a separate check on revenue among payers.

Total time = (2 x n per arm) / daily assigned installs, plus the trial length, plus the payment window.

Two more commands answer the small-team questions:
- `node scripts/paywall-math.mjs mde --baseline 0.05 --installs-per-arm 1000`: the smallest relative lift you can detect with the traffic you have.
- `node scripts/paywall-math.mjs duration --baseline 0.05 --lift 0.2 --daily-installs 65 --trial-days 7 --payment-window-days 7`: calendar days for the test.

Worked small-app example (hypothetical): 2,000 installs a month is about 65 a day, install-to-paid baseline 5%. For +20% you need 8,158 per arm, so 252 days to fill both arms, plus 14 for trial and payment: about 266 days, nearly 9 months. With 1,000 installs per arm (about 1 month of traffic) the smallest detectable lift is about +62%. A paywall copy change will not move the rate that much, so do not A/B it on install-to-paid.

### Low-traffic rule
If the required sample takes more than 3 months of installs, do not run an A/B on install-to-paid. Instead:
1. Run 5 interviews and a short usability pass on the screen (diagnosis step 4).
2. Ship the change that the evidence supports.
3. Compare the cohort before with the cohort after on the same metrics, and label it "not causal": seasonality, ad mix and product changes can explain the gap.
4. Test only big changes (plan structure, trial design, moving the paywall) and use a higher-volume diagnostic (paywall reach, trial start) as a signal, never as the goal.

### Analytics missing
If you cannot assign arms or count assigned installs, a before and after read is the only option. Write down the change date, keep the traffic source mix, compare equal-length windows including the full trial and payment window, and flag it as weak evidence. Add install-level event logging before the next change.

## 7. Funnel table to keep

| Stage | Count per arm | Rate of assigned installs |
|---|---|---|
| Assigned installs | | 100% |
| Onboarding completed | | |
| Paywall seen | | |
| Trial started or direct purchase | | |
| Paid after trial | | |
| Refunded | | |
| Active at D30 / renewed | | |
| Net revenue | | per install |

## 8. Reading third-party benchmarks

Benchmarks (see `evidence.md`) are other apps, other mixes, and vendor-defined metrics. Compare against your own last version. A benchmark can tell you a metric is odd, not what to change.
