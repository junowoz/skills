# Owner handoff

Two parts: the environment table the agent fills in, and the ordered list of what only the owner can do. Values never appear in the table; it says where each value lives.

## Environment table

One row per value. Keep it in the project's docs, generated from one source if the project has a check script. "Where" is one of: app config in the repository, build service variable, server secret store, server variable, provider console, or the owner's shell during setup.

Rows most mobile apps need (rename to the project's names):

| Name | Where | Public or secret | How to get it | What breaks without it |
| --- | --- | --- | --- | --- |
| Payment provider public SDK key, iOS | EAS env | public | Provider dashboard, App Store app | Store build fails the guard; no purchase screen |
| Payment provider public SDK key, Android | EAS env | public | Provider dashboard, Play app | Same, on Android |
| Payment provider secret key | server secret | secret | Provider dashboard, API keys | Purchases never unlock access on the server |
| Provider webhook auth value | server secret and provider webhook settings | secret | Generate it (`openssl rand -hex 32`) | Renewals and refunds arrive only when the app opens |
| App Store Connect in-app purchase key (`.p8`, key id, issuer id) | provider dashboard | secret | App Store Connect, Users and Access, Integrations | iOS purchases not validated |
| App Store Server Notifications URL | App Store Connect | public | URL shown by the provider | Renewals and refunds arrive late |
| Play service account JSON | provider dashboard | secret | Google Cloud service account with Play Developer API access, invited in Play Console | Android purchases not validated |
| Play real-time developer notifications topic | Play Console | public | Topic shown by the provider | Android renewals arrive late |
| Store grace periods | App Store Connect and Play Console | n/a | Subscription settings | A failed renewal cuts access at once |
| Apple Team ID | server variable | public | Apple Developer, Membership | Sign in with Apple off |
| Sign in with Apple key (key id and `.p8`) | server secret | secret | Apple Developer, Keys | Sign in with Apple off; token revocation on deletion skipped |
| Apple Services ID (web and Android sign-in) | server variable | public | Apple Developer, Identifiers | Apple sign-in off outside iOS |
| Google OAuth client | server or auth backend settings | secret | Google Cloud Console, Credentials; publish the consent screen | Google sign-in hidden |
| Android signing certificate SHA-256 | server variable (asset links) | public | Play Console, App integrity | Android app links and sign-in return fail |
| App Store app id (numeric) | `eas.json` submit profile | public | App Store Connect app record | `eas submit` asks or fails; no Smart App Banner |
| EAS submit credentials (App Store Connect API key, Play service account) | EAS dashboard | secret | Expo submit docs | Submit asks interactively |
| Third-party AI key | server secret | secret | Provider console | AI features answer unavailable; the manual path must still work |
| Analytics public key | EAS env | public | Analytics project | No analytics |
| Review demo account password | App Store Connect and Play Console only | secret | Owner | Review cannot sign in |

## What only the owner can do, in order

1. Enroll in the Apple Developer Program (an organization needs a D-U-N-S number, a public website and a work email) and create the Google Play Console account. Allow days to weeks.
2. Accept the agreements: Apple paid apps agreement with banking and tax, Play payments profile, the payment provider's terms.
3. Decide prices, plans, intervals, trial or no trial, and the storefronts at launch.
4. Create the App Store Connect app record and the Play app, or approve the agent doing it with `eas submit`.
5. Create and store the keys in the table. Sign in and enter every verification code yourself.
6. Set the server secrets and EAS variables, then run the project's integration check until nothing required is pending.
7. Create the review demo account and enter its password in the consoles, never in the repository.
8. Answer the review forms: App Privacy, Data safety, age rating and content rating, export compliance, EU trader status, target audience, ads declaration. The agent drafts; you confirm.
9. Confirm the AI provider's data terms before any "does not train on your data" sentence is published.
10. Add yourself and testers to TestFlight internal testing and the Play internal track, and test a sandbox purchase on a real phone.
11. Press submit for review and release. Each is a separate yes.
