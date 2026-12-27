# Store snapshot, December 2026

Read on 1 December 2026. Rules, dates and fees change. Before relying on any line, open its source and read the live page. If the live page says something else, follow it and note the change in your report. Lines marked UNVERIFIED were not confirmed on an official page.

## Apple App Store

| Fact | Source |
| --- | --- |
| App Review Guidelines last updated 16 October 2026 | https://developer.apple.com/app-store/review/guidelines/ |
| 3.1.1: features unlocked in the app use In-App Purchase; restorable purchases need a Restore control | https://developer.apple.com/app-store/review/guidelines/ |
| 3.1.1(a): on the US storefront, buttons, external links and calls to action to other purchase methods need no entitlement; on every other storefront they are not allowed | https://developer.apple.com/news/?id=9txfddzf |
| US link-out commission: none collected since the April 2025 court order; a cost-based commission may follow. Supreme Court docket 25-1311 set for argument 11 January 2027. Do not build pricing on 0% | https://www.supremecourt.gov/docket/docketfiles/html/public/25-1311.html |
| 3.1.2: a subscription gives ongoing value, lasts at least seven days and works on all the person's devices; describe what the person gets before asking them to subscribe | https://developer.apple.com/app-store/review/guidelines/ |
| Subscription proceeds: 70% in the first year, 85% after one year of paid service | https://developer.apple.com/app-store/subscriptions/ |
| Multiseat purchases for organizations through Apple Business Manager, on by default for auto-renewable subscriptions (22 October 2026) | https://developer.apple.com/news/?id=yfo21auu |
| 4.8: a third-party sign-in for the main account needs an equivalent option that limits data to name and email and lets the person hide the email (Sign in with Apple qualifies) | https://developer.apple.com/app-store/review/guidelines/ |
| 5.1.1(v): an app that creates accounts offers account deletion inside the app | https://developer.apple.com/app-store/review/guidelines/ |
| 5.1.1(iv): when a person declines a permission, offer an alternative (for example a typed address instead of location) | https://developer.apple.com/app-store/review/guidelines/ |
| 5.1.2(i): disclose where personal data goes to third parties, including third-party AI, and get explicit permission first (13 November 2025) | https://developer.apple.com/news/?id=ey6d8onl |
| 2.5.19 (new): no hidden, dormant or undocumented features; 2.3.14 (new): creative assets carry no prices or unverifiable claims (16 October 2026) | https://developer.apple.com/news/?id=92th7e5i |
| Since 28 April 2026, uploads use Xcode 26 and the iOS 26 SDK. Since 9 September 2026, the app must target iOS 13 or later. A move to the iOS 27 SDK in April 2027 is expected, and was not on this page on 26 December 2026 (UNVERIFIED) | https://developer.apple.com/news/upcoming-requirements/ |
| From April 2027, every submission includes iPhone Duo screenshots | https://developer.apple.com/news/?id=kkphp5qo |
| Age rating: new descriptors (Shared Location, Dating and Relationships) must be answered for all apps by 12 January 2027 | https://developer.apple.com/news/?id=yxkh08us |
| Privacy manifests and required-reason API declarations, including third-party SDKs, required since 1 May 2024 | https://developer.apple.com/news/upcoming-requirements/ |
| App Privacy: data sent off the device and kept longer than needed to serve the request in real time counts as collected; partners' collection counts as yours | https://developer.apple.com/app-store/app-privacy-details/ |
| Export compliance: answer the encryption questions; `ITSAppUsesNonExemptEncryption` skips the prompt; the developer owns the classification | https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance/ |
| EU storefronts need trader status (since 17 February 2025), or exclude them | https://developer.apple.com/news/upcoming-requirements/ |
| Organization enrollment: 99 USD a year, a legal entity, a D-U-N-S number, a public website and a work email on its domain. Apple publishes no review time | https://developer.apple.com/programs/enroll/ |
| TestFlight: internal testers up to 100 with no Beta App Review; external testers up to 10,000 with Beta App Review on the first build of each version; builds expire after 90 days | https://docs.expo.dev/submit/testflight.md |
| Accessibility nutrition labels are voluntary for now; Apple says they will become required. No date found (UNVERIFIED) | https://developer.apple.com/help/app-store-connect/manage-app-accessibility/overview-of-accessibility-nutrition-labels/ |

## Google Play

| Fact | Source |
| --- | --- |
| Since 31 August 2026, new apps and updates target Android 16 (API 36) or higher. API 37 expected August 2027 (UNVERIFIED) | https://support.google.com/googleplay/android-developer/answer/11926878?hl=en |
| Play Billing Library 8 is the minimum for new apps and updates; version 8 is deprecated on 31 August 2027 | https://developer.android.com/google/play/billing/deprecation-faq |
| Subscriptions: show price, billing period, auto-renewal, trial terms and the real billed price before purchase, with no extra tap; link to manage or cancel | https://support.google.com/googleplay/android-developer/answer/9900533?hl=en |
| US alternative billing and external content links programs exist since 9 December 2025; enrolled apps report transactions and pay fees | https://support.google.com/googleplay/android-developer/answer/15582165?hl=en |
| Data safety: one form per package, every SDK declared; data handled only in memory for a real-time request is answered in the form but not shown | https://support.google.com/googleplay/android-developer/answer/10787469?hl=en |
| Account deletion: in the app and through a public web URL entered in Play Console | https://support.google.com/googleplay/android-developer/answer/13327111?hl=en |
| Broad photo and video permissions only for apps whose core function needs them; others use the system photo picker | https://support.google.com/googleplay/android-developer/answer/14115180?hl=en |
| Foreground services need a declared type and a Play Console declaration with a video | https://support.google.com/googleplay/android-developer/answer/13392821?hl=en |
| 16 KB memory pages: from 1 February 2027, updates that do not support them cannot be released | https://developer.android.com/guide/practices/page-sizes |
| Personal accounts created after 13 November 2023 run a closed test with 12 testers for 14 days before production. The page does not mention organization accounts (UNVERIFIED exemption) | https://support.google.com/googleplay/android-developer/answer/14151465?hl=en |
| Internal testing: up to 100 testers, available minutes after upload, usable before the store listing is complete | https://support.google.com/googleplay/android-developer/answer/9845334?hl=en |
| Listing: icon 512 x 512, feature graphic 1024 x 500, 2 to 8 phone screenshots; content rating, Data safety, target audience, ads, app access and privacy URL are required | https://support.google.com/googleplay/android-developer/answer/9866151?hl=en |
| The pre-launch report crawls each uploaded bundle; give it a test login under App access | https://support.google.com/googleplay/android-developer/answer/9842757?hl=en |

## Tools

| Fact | Source |
| --- | --- |
| asc command-line tool: unofficial, MIT, release 7.10.0 on 1 December 2026; telemetry on by default (`asc telemetry disable`); keys in the macOS keychain by default | https://github.com/rorkai/App-Store-Connect-CLI |
| EAS: `eas submit` can create the App Store Connect app record on the first submission | https://docs.expo.dev/submit/testflight.md |
| `npx testflight` creates credentials, runs a production build and submits it to internal testing in one command | https://docs.expo.dev/build-reference/npx-testflight.md |
