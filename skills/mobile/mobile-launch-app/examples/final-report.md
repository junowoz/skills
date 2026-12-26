# Example of a final report (made-up app)

**Trailbook 1.0 is on TestFlight for internal testers. It is not submitted for review: that needs your yes.**

| Area | State | Evidence |
|---|---|---|
| iOS build 14 | verified | Release build on the smallest and largest simulator, largest text |
| iOS purchase and restore | verified | Sandbox account on TestFlight, monthly and yearly |
| Android build | implemented | Runs on an emulator. Not verified on a phone |
| Android purchase | blocked | Needs a Play service account |
| Account deletion | verified | Test account removed from 6 tables; Apple token revoked |

**Changed since the store snapshot:** nothing in the sections used (read today).

**Decided without asking:** tablet support is off, because the layout was never designed for iPad.

**For you, in order**
1. Create the Play service account and store it in the payment provider.
2. Test one purchase on your own phone.
3. Reply "submit" when you want App Review to start.

Why this is a good report: the first line says what is live and what is not, each state has evidence, "blocked" names what unblocks it, and the owner's list is short and ordered. A bad one says "The app is ready to launch!" while Android purchases were never run.
