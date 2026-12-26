# App Store Connect tasks

You can do every task here in the App Store Connect site, with the build service (EAS for Expo), or with the unofficial `asc` command-line tool (https://github.com/rorkai/App-Store-Connect-CLI). Choose **one tool per task** and write the choice down, because two tools that write the same metadata overwrite each other.

`asc` needs an approved Apple Developer membership, an App Store Connect API key made by the owner in their own browser, and this setup:

```sh
brew install asc
asc telemetry disable            # telemetry is on by default
asc auth login                   # stores the key in the keychain
asc auth status --validate
```

Its authors also publish optional skills for each task (names start with `asc-`, https://github.com/rorkai/app-store-connect-cli-skills). Pin them to a commit and read the diff before an update. Skip web sign-in commands and anything that reads codes from Messages.

## Map

| Task | Writes to Apple | Optional asc skill | Notes |
| --- | --- | --- | --- |
| Find app, build, version or tester ids | No | asc-id-resolver | Read only |
| Create the app record | Yes | none advised | The owner does it by hand, or `eas submit` does it on the first upload. Avoid browser automation of the Apple site |
| Bundle ids, capabilities, certificates, profiles | Yes | asc-signing-setup | Skip when EAS manages credentials. Revoking needs exact ids and the owner's yes |
| Build, archive, version numbers | On upload | asc-xcode-build | For native Swift. Expo builds with EAS |
| Wait for processing, latest build, expire old builds | When expiring | asc-build-lifecycle | Expiring needs the owner's yes |
| TestFlight groups, testers, What to Test | Yes | asc-testflight-orchestration | Internal first. External groups trigger Beta App Review |
| Store metadata and assets | On apply | asc-metadata-sync | Keep one source. Do not run beside EAS Metadata |
| Translate the listing | On push | asc-localize-metadata | Read every translation for tone and for the 30 and 100 character limits |
| Release notes from the git log | No | asc-whats-new-writer | Draft only; the owner approves |
| Subscription names per locale | Yes | asc-subscription-localization | After the catalog exists |
| Resize and check screenshots | No | asc-screenshot-resize | Local, macOS `sips` |
| Capture, frame, upload screenshots | On upload | asc-shots-pipeline | Local capture works without the account |
| Submission readiness, stuck review | On cancel or retry | asc-submission-health | Read-only checks first |
| Stage a version, attach a build, submit, release | Yes | asc-release-flow | Dry run first. Submit and release each need a yes |
| Match products with RevenueCat | Yes, both sides | asc-revenuecat-catalog-sync | Audit mode first |
| TestFlight crashes, feedback, hangs | No | asc-crash-triage | Read only |
| Download analytics reports | No | asc-analytics-reports | Read only |

## Before the account exists

1. Write the listing (name, subtitle, keywords, description, What's New, privacy and support URLs) in one local source.
2. Prepare screenshots at the exact sizes.
3. Draft review notes, with the demo account path and every feature flag.
4. Draft App Privacy and Data safety answers from the data flow.
5. Name product ids so they match the payment provider's entitlements.

## When the account is approved

1. The owner creates an API key with the App Manager role (Admin only if a task needs it) and keeps the `.p8` outside every repository.
2. Read-only commands first. Then writes, each with a dry run and the owner's yes.
