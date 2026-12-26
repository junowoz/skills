# Diagnosis: find the unanswered question

Source: the conceptual model and decision sequence come from "The Hidden Psychology of High-Converting Paywalls" (an 8-page analytical synthesis for founders, not peer reviewed; it says so itself). The model is declared conceptual, not an estimated conversion function. Status: CONFIRMED at source for what the paper says; the model itself is untested.

## The model

U = V - (P + R + F)

- V, perceived value: how much the person believes the product will change something they care about.
- P, price: the amount, and how it compares with the alternatives they can see.
- R, perceived risk: fear of being charged by surprise, forgetting to cancel, learning too late that it does not work for them.
- F, friction: the mental and physical work needed to understand the offer and choose.

Use it to name the problem in a sentence ("risk is high because the trial text hides the billing date"). Do not use it to score screens or to predict a lift. A polished interface cannot fix weak product-market fit. A small gain in comprehension can make a good product easier to buy.

## The decision sequence

1. Recognise the problem. Does the app address something I have?
2. Imagine the outcome. Will it work for me?
3. Understand the offer. What do I get, for how long, at what price?
4. Decide. Is it worth it now?

Each step has a different source of hesitation, so each needs a different fix. Changing the price screen when people stop at step 1 wastes the test.

## Step by step diagnosis

1. Record the funnel with exposure: installs, onboarding completed, paywall seen, trial started, first payment, refund, cancel before billing, renewal. If paywall exposure per install is unknown, measure that first.
2. Find the largest drop that is not explained by the product itself.
3. Match the drop to a question in the sequence (table below).
4. Interview five recently churned trial users. Ask what they expected, what they did not understand, what they feared. Classify each reason as value, price, risk or effort. Count repeats. Five is a screening step, not a statistic.
5. Write one falsifiable hypothesis: "If we show the billing date and reminder on the paywall, then the share of trial users who cancel on day 0 or 1 falls, because fear of surprise charges is the main objection."
6. Pick the primary metric and guardrails before you build (see `metrics-experiments.md`).

## Diagnosis to experiment table

Based on Table 2 of the paper, extended with measures and guardrails by this skill.

| Diagnosis | Experiment (one change) | Primary measure | Guardrails |
|---|---|---|---|
| Low value: people do not see why they need it | Outcome-led onboarding and hero versus feature-led, same product and price | Net revenue per assigned install; paid conversion | Onboarding completion, D7 retention |
| Trial anxiety: trials start, few pay, early cancels | Billing timeline with reminder versus current trial text | Trial-to-paid for the full trial cohort | Cancels before billing, refunds, billing tickets |
| Price objections: plans viewed, not chosen | Transparent annual versus monthly comparison, both reachable, shown price equals checkout | Net revenue per eligible install, plan distribution | Refunds, renewal rate, complaints |
| Low offer reach: few installs see the paywall | Post-onboarding versus post-activation or contextual paywall; keep a free path | Net revenue per assigned install; paywall reach | D7 retention, rating |
| Complex choice: long dwell, no choice | Simplify copy and comparison without hiding a plan people need | Paid conversion per assigned install | Plan mix shift to cheapest, refunds |
| High refunds: paid but regret | Audit what people think the charge is, then fix terms next to the button | Refund rate; comprehension check | Trial-to-paid, conversion |
| Trial entry unclear: people start trials without knowing what happens next | Billing explainer before the offer (see Mimo and Blinkist in `evidence.md`; both are company-reported bundles, Blinkist's metric is contested) | Trial-to-paid for the full trial cohort; trial opt-in rate | Cancels before billing, refunds, complaints |
| Cheap-plan drift: most pick monthly, leave in a month | Plan mix test (default, order, annual framing) | Net revenue per install at the horizon | Year-1 cancellation, refunds |

## What not to do

- Do not run three changes in one test and call the result a lesson about one of them. Published case studies bundle changes; copying the bundle teaches you little.
- Do not diagnose from benchmarks alone. Benchmarks describe other apps (see `evidence.md`).
- Do not optimise trial starts. They are a diagnostic.
