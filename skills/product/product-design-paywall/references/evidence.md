# Evidence: case studies, benchmarks, citations

Compiled 2026-12-21 from public sources read during research. Status labels:
- CONFIRMED: read at the source and it says this.
- COMPANY: reported by the company or its partner, no method disclosed (no sample size, duration, split, significance).
- CONTESTED: sources disagree or the metric is ambiguous.
- NOT FOUND: looked for it and could not verify.

Rules for use: never present a case-study lift as an expected result. All lifts below come from combined interventions (many changes at once). Do not quote a number without its source, year and status.

## A. The paper

"The Hidden Psychology of High-Converting Paywalls": 8 pages, an analytical synthesis for founders, not peer reviewed. Its own scope note: results come from cited case studies and may reflect multiple simultaneous changes; screenshots are historical; diagrams and calculations are the author's illustrations. Its Table 1 (A: 1,000 installs, 100 trials, 50% to paid, 50 paid; B: 1,000, 150, 30%, 45 paid) is hypothetical and its arithmetic checks.

## B. Case studies

### ASL Bloom (Applica), RevenueCat, J. Gossett, 8 May 2025
- Reported: trial conversion +15%, ARPU +12%. Also reported: +28% first real-world goal completion, +18% D30 retention.
- What changed: onboarding rebuilt around motivations and learning goals, social proof screens, goal-based copy, goal setting, a two-step paywall whose first step shows what the learner will achieve.
- Limits: no sample size, duration, split or significance. Many simultaneous changes. Author is an agency partner publishing on the vendor's blog.
- Status: COMPANY.

### Zumba (Perceptycs), RevenueCat, N. Hudson, 28 January 2025
- Reported: only about 40% of users who finished onboarding met a paywall; about 80% of trial starters began within minutes of the first session; moving the paywall to the end of onboarding helped reach the target cost per acquisition for the first time. Monthly trial removed, monthly price raised relative to annual, annual anchored (no numbers disclosed). Creative tests: 10x volume, CPA down 52% after three weeks. $4.5M ARR in 14 months, over 30,000 subscribers (per RevenueCat tracking).
- What changed: paywall timing, plan structure, creative, all in one program.
- Limits: no uplift per change. Prices in the paper's figure ($14.99 monthly, $99.99 annual, $79.99 special offer) come from screenshots and were not checked at pixel level.
- Status: COMPANY (partner agency); the 40% is a reported figure; price numbers NOT FOUND in text.

### Blinkist, UX Planet, J. Day (paper dates it 2021)
- Reported: redesigned trial entry with an explanation of how the trial works and a reminder before billing.
- The "+23%": the paper says 23% increase in conversion. Secondary sources say 23% more trial sign-ups, plus 55% fewer complaints, 4% higher trial retention, notification opt-in from 6% to 74%, and a reminder on day 5 of 7. None cite a method. A RevenueCat podcast episode is titled "Ethical design at Blinkist led to 23% growth".
- Limits: the original article returned HTTP 403 and was not read. The metric (sign-ups versus conversion) is not confirmed. The year 2021 is not verified.
- Say it like this: "+23% trial starts, reported by the company, original unread."
- Status: COMPANY / secondary; metric CONTESTED.

### Mimo, RevenueCat, E. Gamsriegler, 19 May 2026 (now titled "This is not a playbook: how Mimo grew customer LTV by 65%")
- Reported: clearer trial explanation inspired by Blinkist; trial opt-in more than doubled; trial-to-purchase about +50% (later "53% lift"); more full-price payers instead of later discounts; customer LTV +65% over about three quarters; paid CAC down 20%; monthly proceeds +35%. A yearly price increase of 20% raised ARPU with no change in conversion (one app, no method).
- Figure in the paper: 30-day trial, 79.99 EUR per year. Consistent with the figure; not independently verified.
- Correction: the paper cites this article as "2x blended LTV/CAC in less than 12 months". That title is not on the live page (NOT FOUND). Do not repeat "2x".
- Status: COMPANY; qualitative direction CONFIRMED.

### Driver's-license app and three others, RevenueCat, V. Baghdasaryan (Paywalls.Design), 27 March 2025
- Driver's license app: ARPU +17.02% after a shorter second paywall, optional trial toggle, real App Store reviews, weekly plan on the main screen.
- Fintech: view-to-subscription +20% (2.7% to 3.24%). Party game: install-to-trial +31%, revenue +64%. Food app: install-to-trial +72%.
- Note in the article (dated February 2026, after the original date): Apple now rejects iOS paywalls with a trial toggle; Android still allows. Vendor statement, no Apple primary source found. Verify in review.
- Status: COMPANY.

## C. Academic and primary sources

- Tversky and Kahneman (1974), "Judgment under uncertainty: Heuristics and biases", Science 185(4157), 1124-1131, DOI 10.1126/science.185.4157.1124. CONFIRMED (standard citation, not re-fetched). Shows that starting values shift estimates (anchoring).
- Chernev, Boeckenholt, Goodman (2015), "Choice overload: A conceptual review and meta-analysis", Journal of Consumer Psychology 25(2), 333-358, DOI 10.1016/j.jcps.2014.08.002. Meta-analysis of 99 observations, N = 7,202; four moderators (choice set complexity, decision task difficulty, preference uncertainty, decision goal). Contrast: Scheibehenne et al. (2010) found a mean effect near zero. CONFIRMED via a university summary; abstract not read verbatim.
- Apple App Review Guidelines 3.1.2: (a) subscriptions give ongoing value, period at least 7 days, work on all devices, no bait-and-switch; (c) before asking to subscribe, clearly describe what the user gets. Price, trial, renewal and cancel disclosure details are in Schedule 2 of the Developer Program License Agreement (not read). Page date not visible. CONFIRMED.
- Google Play subscription policy (support.google.com/googleplay/android-developer/answer/9900533, footer 2026). CONFIRMED (primary). Details in `compliance.md`.
- WCAG 2.2 SC 2.5.8 (AA, 24 x 24 CSS px minimum) and 2.5.5 (AAA, 44 x 44). CONFIRMED (W3C Understanding documents).

## D. Benchmarks 2026

RevenueCat, State of Subscription Apps 2026, blog "subscription-app-trends-benchmarks-2026", 19 March 2026; more than 115,000 apps and more than $16B revenue per press. Only the blog summary was read, not the full report. Status: COMPANY unless noted.

| Item | Figure | Notes |
|---|---|---|
| Hard paywall vs freemium at day 35 | 10.7% vs 2.1% | Chart caption says download-to-paid, text says trial-to-paid: CONTESTED metric. |
| One-year retention, hard vs freemium | 27% vs 28% | Same ambiguity does not apply, but self-selected app types. |
| Median trial-to-paid, trials of 17 to 32 days | 42.5% | Observational. |
| Median trial-to-paid, trials under 4 days | 25.5% | Observational. |
| Share of trials shorter than 4 days | 42.1% (2025) to 46.5% (2026) | Trend. |
| Cancellations in 3-day trials | 55.4% on day 0, 84% by day 1 | |
| Annual subscribers cancelling in year 1 | about 72% (2026) vs about 56% (2025) | 35% of annual cancellations in the first month. |
| AI apps median trial-to-paid | 8.5% vs 5.6% non-AI | Via TechCrunch, 10 March 2026; not checked at source. |

Caution: median benchmarks hide app type, price, region and paywall model. Use as context, not targets.

## E. Web SaaS benchmarks (not mobile)

- First Page Sage aggregate (86 SaaS firms, Q1 2022 to Q3 2025): trial-to-paid 18.2% for opt-in trials (no card) versus 48.8% for card-required; freemium 2.6 to 3.7% depending on source. Agency dataset, not audited, B2B heavy. Status: COMPANY.
- ChartMogul 1,000-visitor model: card-required trial 35 signups, 10.5 paying; freemium 90, 5.0; no-card trial 45, 3.6. A model, not a measurement. Status: COMPANY.
- Direction only: a card gate lifts conversion per signup but cuts signups. Judge by paying customers per visitor.

## F. Corrections applied to earlier versions of this skill

1. "Hard paywalls convert 5x installs to paid by day 35": figures are right but the metric label is uncertain. Now stated as reported, March 2026, CONTESTED metric.
2. "More refunds" for hard paywalls: not found in the article. Removed.
3. Trial toggle: Apple rejection since February 2026 is a vendor statement; verify.
4. Per-month price display: Google Play says annual plans must not lead with the monthly equivalent. Added.
5. Annual plans: year-1 cancellation 72% (2026) added with the mix warning.
6. Trial length gap (42.5% vs 25.5%): marked observational.
7. Compliance lines for US, EU and Brazil updated (see `compliance.md`).

## G. Not verified

Blinkist original article (HTTP 403); Apple Schedule 2; Chernev abstract verbatim; Tversky and Kahneman re-fetch; full RevenueCat 2026 report (refund figures not found); small text in the paper's screenshots (prices in figures not guaranteed exact); Decreto 11.034 in Brazil; FTC status after May 2026.

## H. Reference list

1. Tversky, A. and Kahneman, D. (1974). Science 185(4157), 1124-1131.
2. Gossett, J. RevenueCat, 8 May 2025, ASL Bloom case study (slug asl-bloom-applica-case-study).
3. Hudson, N. RevenueCat, 28 January 2025, Zumba (zumba-perceptycs-growth-case-study).
4. Day, J. UX Planet, Blinkist (original unread).
5. Chernev, A., Boeckenholt, U., Goodman, J. (2015). Journal of Consumer Psychology 25(2), 333-358.
6. Baghdasaryan, V. RevenueCat, 27 March 2025 (paywall-redesigns-case-studies).
7. Apple, App Review Guidelines, section 3.1.2.
8. Gamsriegler, E. RevenueCat, 19 May 2026 (optimize-funnel-metrics-mimo).
9. RevenueCat, State of Subscription Apps 2026, 19 March 2026 (subscription-app-trends-benchmarks-2026).
10. Google Play Console Help, subscriptions policy, answer 9900533.
11. Directive (EU) 2023/2673, Article 11a of the Consumer Rights Directive.


## I. Added 2026-12-26

Three new sources, supplied as images by the owner, plus a check against the full RevenueCat report. The report (https://www.revenuecat.com/state-of-subscription-apps/) was read on 2026-12-26 through a page-summarising reader, not line by line: open the original before quoting it in public. This section wins over section D where they differ.

### Corrections to section D and section G
- Hard paywall 10.7% vs freemium 2.1% at day 35: the full report defines it as installs with at least one paid subscription within 35 days (download-to-paid). The blog text says trial-to-paid, so keep the CONTESTED label and give the report's definition. Still observational.
- AI apps 8.5% vs 5.6% is the **trial start rate**, not trial-to-paid. AI vs non-AI download-to-paid: 2.4% vs 2.0%.
- 55.4% on day 0 is the share of **cancellations** in 3-day trials, not the share of trials.
- Refund rate, hard vs freemium: 2.5% vs 2.9% (the report calls it probably noise). "More refunds for hard paywalls" stays unsupported.
- Trial-to-paid medians by length: up to 4 days 25.5%, 5 to 9 days 37.4%, 10 to 16 days 35.4%, 17 to 32 days 42.5%.

### RevenueCat, "20 pieces of advice" (image, no method)
Status for every row: COMPANY, observational. It compares different apps, so it does not show that a change causes a result.

| # | Advice | Figure | Limit |
|---|---|---|---|
| 1 | Try a hard paywall | 10.7% vs 2.1% paid by day 35 | See correction above; app types self-select |
| 2 | Do not fear it for retention | Year-one retention about the same | Annual plan, 27% vs 28% |
| 3 | Trial longer than 4 days | 42.5% (17 to 32 days) vs 25.5% | Compares the extremes; no use without a trial |
| 4 | Expect day-0 cancels | 55.4% in 3-day trials | Share of cancellations |
| 5 | Do not price too low | Trial starts 8.9% vs 4.4% | High-priced apps differ in audience and quality |
| 6 | Charge more | Download-to-paid 2.8% vs 1.4% | Does not mean raising your price doubles conversion |
| 7 | Higher prices pay back | Monthly LTV $35.89 vs $6.67 | Same report: annual retention 23% vs 36%, refunds 4.5% vs 2.7% for high vs low price |
| 8 | Push the yearly plan | Yearly-led apps 2x revenue per install by day 14 ($0.36 vs $0.18) | Day 14 favours cash paid upfront; about 72% cancel in year one |
| 9 | Match plan to category | Health & Fitness 68% yearly, games 82% weekly | Context only |
| 10 | Price weekly at $5 | Most common weekly price | Common is not better; weekly prominence is a store risk |
| 11 | Raise prices | Median yearly $31.60 to $34.80 | Trend, about +10%; existing subscribers have consent rules |
| 12 | Win day 0 | 50.6% of paid conversions | |
| 13 | Do not give up after week 1 | 19.2% of conversions at week 6 or later | |
| 14 | Start in North America | Trial-to-paid 34.2% vs 15.2% India and SE Asia | |
| 15 | Go where the money is | Year-one LTV $32 vs $23 global | The report seems to group by developer HQ: VERIFY |
| 16 | AI apps earn more, leave faster | +41% revenue per payer, 30% faster churn | |
| 17 | Pick the category first | Health & Fitness 2.9%, games 1.0% | |
| 18 | Trial benchmark | Travel 43.5%, Photo & Video 22.2% | |
| 19 | The gap is growing | Top 25% +80% or more, bottom 25% -33% | |
| 20 | It is a long road | 4.6% of new apps reach $10K a month within two years | Business category 1.6% |

### Growth Hacking Lab, "What Pays: The Paywalls of 448 iOS Apps Making $500K+ a Month"
Counts from recorded flows. Status: COMPANY; how apps were selected and revenue estimated is not in the images read. It shows what top earners display, not what works: survivorship bias. Counts are in `patterns.md`.

### "The Hidden Psychology of High-Converting Onboarding"
Analytical paper. Its Table 1, the traveler and the route planner are illustrative, by its own scope note. Used in `onboarding.md`. Its sources:
- Milkman et al. (2011), PNAS 108(26), 10415-10420, https://doi.org/10.1073/pnas.1103170108. A date-and-time prompt raised vaccination by 4.2 points over 33.1%; a date-only prompt gave +1.5, not significant. CONFIRMED in the PubMed abstract, 2026-12-26. Vaccination, not apps.
- Loh (2017), Duolingo Blog, https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals/. Optional streak wager: +14% D7 retention. COMPANY, read 2026-12-26. Day 7 is also the reward day.
- Nunes and Dreze (2006), "The endowed progress effect", Journal of Consumer Research 32(4), 504-512. Cited by the paper, original not read.
- Bandura, Adams and Beyer (1977), Journal of Personality and Social Psychology 35(3), 125-139. Cited by the paper, original not read.

Arithmetic of all three sources was recomputed on 2026-12-26: no error found.
