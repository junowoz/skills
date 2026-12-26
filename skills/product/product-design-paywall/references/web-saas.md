# Web SaaS specifics

Mobile rules still apply for honesty and clarity. What changes on the web: you control checkout and billing, there is no store sheet, traffic comes from pages (not installs), and the card question matters.

## Unit of analysis
- Mobile: assigned install. Web: assigned visitor or assigned signup. Pick one, randomise before the first exposure, and keep it for the test.
- Primary metric: net revenue per assigned visitor (or per signup) over a fixed horizon. Paying customers per visitor is the simple version.
- Do not compare a card-gated trial and a no-card trial on trial-to-paid alone. The first filters people out before signup.

## Card required or not (test it)
- Evidence is direction only. First Page Sage (86 SaaS firms, Q1 2022 to Q3 2025): trial-to-paid 18.2% opt-in (no card) versus 48.8% card-required; freemium 2.6 to 3.7%. ChartMogul model for 1,000 visitors: card-required 35 signups and 10.5 paying; freemium 90 and 5.0; no-card trial 45 and 3.6. Vendor and agency data, not audited, B2B heavy.
- Reading: a card gate cuts signups and lifts conversion per signup. The product of the two decides. Test with paying customers per visitor, plus refund and chargeback rate.
- If card is required: say it above the form, say the price and the first charge date, and say how to cancel. Send a reminder email before the first charge. ROSCA and state laws apply (see `compliance.md`).

## Pricing page
- One outcome headline above the plans, written for the buyer's job, not for your feature list.
- Two or three plans. Name by who they are for. Default one. One badge.
- Monthly and annual toggle: label the default, show the billed amount for the period, show the equivalent second. Savings from real prices.
- A "Compare plans" table below the fold, not the hero.
- Seats, usage limits and overage rules in plain words with an example calculation using placeholder numbers labelled as an example.
- Enterprise: a contact path with what to expect (reply time you can keep). No "call us" for plans that could be self-serve.
- Proof: real customer names and quotes with permission, real counts, dated.
- FAQ answering billing questions: when charged, taxes, refunds, cancel, invoices.

## In-app upgrade (web)
- Gate at a named limit ("You used 3 of 3 projects"). Show the limit and the plan that lifts it.
- Trial clock visible: days left and what ends.
- Checkout: embedded or hosted, fewest fields. Show the order summary: plan, period, price, tax, first charge date, renewal.
- After payment: take the person back to what they were doing.
- Failed payment: retry flow with clear message and a grace period. Do not lock people out at the first decline.

## Cancel and downgrade
- Self-serve cancel in account settings, reachable in a few clicks, same channel as signup. EU withdrawal function from 19 June 2026 may apply (VERIFY by country).
- One save offer (pause, downgrade) that matches the stated reason. The cancel button stays visible.
- Confirm with end date and what happens to their data.

## Metrics specific to web
- Visitor to signup, signup to activated, activated to paid, paid to month 3 retained.
- Time to first value, in minutes.
- Payment failure rate and recovery rate (involuntary churn).
- Chargeback and refund rate.

## Accessibility
- Targets at least 24 x 24 CSS px (WCAG 2.2 AA), 44 x 44 where you can. Visible focus. Plan toggle works by keyboard and is announced. Prices are text, not images. Contrast AA.
