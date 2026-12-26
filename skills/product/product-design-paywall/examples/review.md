# Example: a review of one paywall

An invented running app. The request: "Few people start the trial. Fix the paywall."

**What we have**: 1,000 installs a week, 62% see the paywall, 4% of installs start a trial, 41% of trials pay. Three of five people interviewed said a version of "I didn't know if it would charge me today".

## 1. Diagnosis

The open question is **risk**: what will happen to my money? People reach the offer and understand the result, so another headline would not help.

## 2. One hypothesis

If the screen shows the day of the charge and promises a reminder that is really sent, more people start and no fewer pay, because the fear of a surprise charge goes away.

- One change: the billing timeline. Price, plans and picture stay.
- Primary metric: net revenue per assigned install, 60 days after install.
- Size: `node scripts/paywall-math.mjs sample-size --baseline 0.0164 --lift 0.2` (4% × 41% = 1.64% of installs pay). At 1,000 installs a week that is far more than three months, so **do not run an A/B test on paying**. Ship it, compare cohorts and call the result "not causal".

## 3. The screen

> **Run your first 5 km in 8 weeks**
> Three runs a week, adjusted after each one.
>
> **Today** Full access, no charge
> **March 6** We send a reminder
> **March 8** $59.99 for one year, unless you cancel
>
> [Start 7-day free trial]
> Not now · Restore · Terms · Privacy

## 4. Risks

- The reminder has to exist before this ships. A promise that is not kept is worse than none.
- Someone who already used a trial sees "Subscribe for $59.99/year" and no timeline.
- *Verify*: the store's current rules on what sits next to the button.

## 5. Checklist

| Item | Result |
|---|---|
| Amount charged is the largest price | Pass |
| Renewal and way to cancel next to the button | **Fail**: add "Renews each year. Cancel any time in Settings" |
| Close visible from the first frame | Pass |
| Prices come from the store | Not checked, no access to the code |
