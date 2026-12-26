# Onboarding that leads to the paywall

Principle: the paywall is the next step of onboarding, not a detour. Its job is to turn an outcome the person already pictured into a purchase they understand.

Evidence used here: the ASL Bloom case (RevenueCat, 2025), the Zumba case (RevenueCat, 2025) and the paper's guidance. All case results are company-reported and combined interventions. See `evidence.md` for numbers and limits.

## Rules

1. Ask one or two questions that you will really use. Each question must change something the person sees next. If you do not use an answer, delete the question.
2. Reflect the answer back in the first experience and in the paywall hero ("You chose to run a 5K in 12 weeks").
3. Make value specific. Show the actual first workout, the actual next session, the actual locked feature. Do not manufacture a personal result.
4. No fabricated personalisation. Forbidden: invented predictions ("you will reach your goal by 14 March") presented as fact, invented scores, "analysing your answers" screens that do nothing, claims of an AI-built plan when the plan is a fixed template. Allowed: "Based on your goal, we start you here" when that is true; clearly labelled estimates with the basis stated.
5. Keep a way out. Skip or "Not now" is visible. Where the product has a free path, keep it reachable.
6. Show progress honestly (step 3 of 6). Do not pad the flow to inflate perceived effort.
7. Collect permissions (notifications, tracking) after the person sees why. If you promise a trial reminder, ask for notification permission with that reason, and offer email as the fallback.
8. Account creation: delay it until it protects something the person already made, unless the product cannot work without it.

## Flow pattern A: mobile subscription app, value in the first session (scanner, photo, calorie counter, AI tool)

1. Welcome: one outcome line, one button. No feature tour.
2. Goal question (single choice, 3 to 5 options in the person's words).
3. One refinement question only if it changes the result (level, schedule, platform).
4. Quick first win: let them do the core action once with a sample or their own input.
5. Result screen: show the outcome. Offer to keep it or unlock the rest.
6. Paywall (hard or soft per `SKILL.md` section 4): hero shows the result or the plan; timeline if trial; plans; one button.
7. If they close: land in the free state with the result still visible. Add a quiet upgrade entry.

Why: value is obvious fast, so ask for money after the first result. Test whether the paywall goes before or after step 4 (timing test).

## Flow pattern B: habit or learning app, value needs days

1. Welcome with the outcome.
2. Goal and time question (minutes per day or exam date).
3. Build the first session or the first lesson, start it, finish it.
4. Soft paywall after the first completed session, plus contextual gates for premium lessons.
5. Reminder permission, with the reason.
6. Day 2 or 3: second paywall opportunity at a natural gate. Not every session.
7. Monthly to yearly prompt after a month of use.

Why: the person has to feel the habit before a price makes sense. The risk is low paywall reach, so measure reach per assigned install.

## Flow pattern C: setup-heavy tool (finance, planner, creative suite)

1. Welcome with the outcome.
2. Pick the use case (template or goal).
3. Credible preview: show the result with their template, with sample data labelled as sample.
4. Do the minimum setup to get one real result (connect one account, import one file).
5. Paywall at the first limit or when exporting, sharing or automating. Hero is that action.
6. Offer trial or a time-limited full access with the price and end date stated.

## Flow pattern D: web SaaS with signup

1. Landing page with the outcome and the pricing link.
2. Signup with the least fields. Ask the use case in the first screen after signup.
3. Guided first result inside the app (checklist of up to three steps).
4. Trial clock visible and honest (days left, what ends).
5. Upgrade prompt at a limit, with the specific limit named.
6. Card required or not is a test; see `web-saas.md`.

## Flow pattern E: contextual upgrade for an existing free user

1. Person taps a locked feature.
2. A sheet shows that feature working (preview, blurred result, the export they wanted).
3. One line on what unlocking gives them. Plans below, default selected.
4. Close returns them to the exact place they were.
5. Do not show it again in the same session after a close.

## Flow pattern F: win-back and cancel

1. Person starts cancel (in app or Settings).
2. One screen: ask why (single choice), offer one honest save matched to the reason (pause for "not using it now", cheaper plan for "too expensive", feature help for "can't find it").
3. Cancel button is on the same screen and does what it says.
4. Confirmation states the end date of access and that no further charge occurs.
5. Later: store win-back offer once, with price and terms stated.

## Questions that work

- Goal: "What do you want to get done first?"
- Level or situation: "Where are you today?"
- Time: "How much time can you give it?"
- Constraint: "What has stopped you before?"
Use only those that change the hero, plan, or first action. Do not ask age, weight or health data unless the product needs it, and then say why. Treat answers as personal data (see `compliance.md`).

## Measuring onboarding

- Per assigned install: onboarding completion, paywall reach, trial or direct purchase, paid at horizon, D7 retention.
- Time to first value (seconds from install to the first meaningful result).
- Per-question drop-off. A question with high drop-off and no downstream use is a candidate to delete.


## Onboarding as a first useful task (added 2026-12-26)

Source: "The Hidden Psychology of High-Converting Onboarding", an analytical paper. Its traveler, route planner and Table 1 are illustrative. Company results are specific to those companies; behavioral studies only motivate hypotheses. Sources and status: `evidence.md` section I.

**The test:** do more people finish a useful task and come back to do it again? Finishing setup does not count. P(A) = P(S) x P(A given S): a shorter setup can be cancelled out by a first task pitched too high.

**Four questions, in order:** Relevance (is this my situation?), Effort (how long until I begin?), Confidence (can I do it?), Trust (what must I share?).

### Rules
1. **Two-phone test.** Give opposite answers on two phones. If the next screens match, delete the question or use the answer.
2. **Count decisions, not screens.** For each answer: does the person know it, is a mistake easy to fix, could the app learn it from an attempt? Prefer a short attempt, a suggested level and an easy switch.
3. **Check the cost of a step.** Illustrative: 80% reach x 50% finish = 40 per 100. If an extra step cuts reach to 70%, more than 57.1% must finish to gain anything.
4. **First unaided success.** Watch one, try with a hint, do a different one alone, see what worked. Keep help available. The second, different task is the evidence.
5. **Credit only real progress.** Carry items already recognised into the first review and say why. Recognition is not recall: success copy states exactly what was done.
6. **Test the refusal path.** With a permission off, the task can still be finished and earlier choices survive.
7. **Ask for an account when there is something to save.** The draft survives email verification and a restart. Say where data is stored.
8. **Plan the second session.** Name an occasion and a task. Goal and notification consent are separate choices; the task waits even without a reminder. After a miss, offer one short review, no guilt.

### Activation
Define the event, the window and the scoring, once per person, the same task in both arms. R7 = activated and repeated on another day within 7 days / all assigned, including people who never finished setup. Report the share of all assigned who succeed within 1, 5 and 10 minutes: a median among finishers can fall because slow people gave up.

Illustrative Table 1 (A / B, 1,000 assigned each): setup 700 / 850; first task 420 / 408; repeated 210 / 170; R7 21% / 17%. B gains 150 setups and loses 40 repeaters. The table cannot say why.

### What to test first
| Observed | First change | Measure |
|---|---|---|
| Wrong topic | Choice of two real situations | First exercises per assigned user, topic changes |
| Level too high | Switch during the first exercise | Repeat use per assigned user, level changes |
| Relies on the tutorial | Remove one hint on a fresh example | Unaided success on a common task |
| Permission refused | Keep the manual path | Task completion after refusal |
| Lost work | Restore the draft after verification | Work saved and reopened, lost drafts |
| No second visit | A specific task for tomorrow, optional time | Second session in 48 h, week-two use, return after a miss |

Procedure: fix population, event and window; one primary outcome, smallest gain worth shipping, sample and stopping rule; randomise before the first changed screen; verify event counts including skips, refusals and restarts; compare all assigned and report uncertainty, paid conversion and harms.

**Keep, move or remove a screen:** can the person do it alone ten minutes later, and can they pick it up tomorrow?
