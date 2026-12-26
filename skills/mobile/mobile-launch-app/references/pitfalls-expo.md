# Pitfalls on an Expo project

Each rule cost time on a real Expo app. The reason follows each rule so you can tell when it no longer applies.

## Styling and layout

- **Do not rely on NativeWind classes on animated components or on a Pressable whose `style` is a function.** On native, the class styles can be dropped without an error, so the button renders unstyled or loses its pressed state. Pass a resolved style object, or use one shared pressable that already merges class styles and animated styles, and check it on a device.
- **Decide the header of every route presented as a sheet, per platform.** On iOS such a route can show the stack header, a second custom header, or none, depending on the presentation. Set the header options on the route itself, then look at it on iOS, Android and the web. A sheet without a title needs a drag area large enough to grab, not a 4 pt grabber.
- **Turn tablet support off unless you test it.** With it on, iPad can open the app in landscape and split view, and App Review tests on an iPad.

## Permissions and consent

- **A custom screen before a system permission prompt has one button, "Continue".** A "Not now" button or an "Allow" label is a common rejection reason (guideline 5.1.1), because the system prompt already lets people decline.
- **The AI consent text must be literally true for the code that ships.** If the sheet says client names are never sent, check every field the request carries, including free-text fields where people type names and addresses because a placeholder suggested it. Do not publish "the provider does not train on your data" until the contract confirms it. The site, the app and the store answers say the same thing.
- **Add a permission and its disclosures in the same change.** A new microphone or location feature needs the purpose string, the removal of any blocked permission in the app config, the privacy manifest entry, App Privacy, Data safety and the privacy policy. A plugin default can also add a permission you did not ask for: read the merged manifest after prebuild.

## Builds and versions

- **Test the UI on a release build, not a dev client.** The dev client adds a Metro connection and a dev menu that make UI test drivers hang and timing differ.
- **Keep native libraries at the versions the Expo SDK bundles.** A newer minor of Reanimated or Worklets than the SDK lists can break native builds, and `expo install --check` does not always flag it. Upgrade them with the next SDK.
- **Hold a styling library on its stable major.** A release candidate of a major version can change class handling across the app.
- **One build guard, wired to the EAS pre-install hook.** It fails on an http API URL, a missing payment provider key, a test key in a production build, or a server secret in an `EXPO_PUBLIC_*` variable. Two guards drift, and the stricter one tends to be the one not wired.

## Payments

- **A paywall never shows developer text.** When the store or the provider key is missing, the paywall can fall back to a message meant for developers. A store build must fail the guard instead, and a dev build shows a plain "Purchases are not available in this build".
- **Show store-localized prices.** Use the price string, currency and per-month price from the store product. A price typed in the code is wrong in other countries and may break the disclosure rules. Copy every field the paywall needs when mapping products, or the yearly card loses its monthly line.
- **The reviewer must reach the purchase screen.** A demo account with free access may never see the plans. Write the exact path in the review notes, or make the plan list visible to that account.
- **Strings differ per platform.** "No purchases found for this Apple ID or Google account" on iOS names another platform and gets rejected. Keep one string per platform and add a test that no iOS-reachable string names Google, Android or a web payment address.

## Store review

- **List every remote flag in the review notes.** Guideline 2.5.19 treats undocumented switches as hidden features. A flag may switch a feature off; it never unlocks a paid feature.
- **Sign in with Apple and Google ship together on iOS.** If the Apple keys are missing on the server, hide Google on iOS too.
