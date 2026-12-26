# App Store assets: sizes, rules and a method

For any iOS app. Facts are paraphrased from Apple pages. Codes such as [A1] point to the list at the end, which has the URL and the date read. "Inference" and "method" mark our own reasoning, not Apple's words. "Not stated" means the pages read do not say it.

## 1. What to make

| Asset | Need | File | When |
| --- | --- | --- | --- |
| Screenshots, large iPhone | Yes | 1320 x 2868 | First version |
| Screenshots, medium iPhone | Yes, see section 2 | 1206 x 2622 | First version |
| Screenshots, iPad 13 inch | Only if the app supports iPadOS | 2064 x 2752 or 2048 x 2732 | First version |
| Screenshots, iPhone Duo | Optional until April 2027 | 1398 x 2034 and 2007 x 2853 | After a test on Duo |
| App icon | Yes, inside the build | 1024 x 1024 | First version |
| Product page header | Optional | 3840 x 1646 PNG | First version or later |
| Search results image | Optional | 3840 x 2560 | Later is fine, see section 4 |
| App preview | Optional | 886 x 1920, 15 to 30 s | After launch |
| Custom product pages, tests | Optional | Same sizes | After release |

## 2. Screenshots

| Item | Rule | Source |
| --- | --- | --- |
| Count | 1 to 10 per device size | [A1] |
| Format | .png, .jpg, .jpeg | [A1] |
| Alpha | No alpha channel, no transparency | [A1] |
| Pixels | Exactly one of the accepted sizes, portrait or landscape | [A1] |
| Scaling | When the interface is the same, a larger set is scaled down for smaller screens | [A1] |
| In search | Up to 3 can show, depending on orientation | [A2] |
| File size, color profile, safe area | Not stated | [A1] |

Accepted portrait pixels (landscape is the same pair reversed) [A1]:

| Class | Pixels |
| --- | --- |
| iPhone Duo, outer / inner | 1398 x 2034 / 2007 x 2853 |
| Dynamic Island, large | 1260 x 2736, 1290 x 2796, 1320 x 2868 |
| Face ID, large | 1284 x 2778, 1242 x 2688 |
| Dynamic Island, medium | 1179 x 2556, 1206 x 2622 |
| Face ID, medium | 1170 x 2532, 1125 x 2436, 1080 x 2340 |
| Home Button, large / medium | 1242 x 2208 / 750 x 1334 |

**Why two sizes.** The same Apple page gives two rules [A1]. The list at the top asks for the Dynamic Island **medium** display. The device table asks for Face ID **large** when no Dynamic Island large set is given. Uploading 1320 x 2868 and 1206 x 2622 satisfies both. App Store Connect has the last word: look at which slots it marks as required.

### iPhone Duo

- Required from April 2027. The specification page limits this to apps built with the iOS 27.1 SDK or later [A1]; the release note of 2026-10-05 says any app submitted from then on [A3]. Plan for the wider rule.
- Duo screenshots put a "made for iPhone Duo" badge on the product page [A1]. Uploading them is a claim, so test the app on Duo first.
- Built with the iOS 26 SDK, the app sits in the middle of the open screen with empty space. With iOS 27 it fills most of it. With iOS 27.1 it uses all of it, and bars can turn vertical [A4].
- Fixed orientation, hardcoded sizes and checks for a device type can break the layout [A4]. The Duo simulator comes with Xcode 27.1 [A4].
- Whether both displays need screenshots: not stated. Prepare both.

### Content

| Do | Do not |
| --- | --- |
| Show the app in use in more than half of each device's set: 2 of 3, 3 of 4 [A5] | Send only title art, sign-in or splash screens [A6, 2.3.3] |
| Put the strongest features first, in the order a person would use them [A2] | Spend a whole image on praise or a call to action [A2] |
| Use a short phrase that adds to the picture [A2] | Let text or art cover the app's main function [A5] |
| Use invented account data and material you have rights to [A6, 2.3.9] | Show a real person's data [A6, 2.3.9] |
| Match the current interface and update with new versions [A5] | Show a misleading or different interface [A5] |
| Say when a shown feature needs a purchase [A6, 2.3.2] | Put prices in screenshots or previews [A6, 2.3.7] |
| Keep every image fit for age 4+ [A6, 2.3.8] | Name other mobile platforms or app marketplaces [A6, 2.3.10] |
| Spread one app picture across two or more images if it helps [A5] | Use URLs, copyright signs, unproven claims or Apple's own awards such as Editor's Choice [A2] |

Device frames are not required. If you use one, take Apple's own latest-generation bezel and do not tilt, crop, cover, animate or add shadows and reflections. The status bar shows full network, Wi-Fi and battery [A7].

## 3. A method for a distinctive set (method, not Apple rules)

1. **Look at the neighbors.** Open the first three screenshots of 6 to 10 competitors. Note their first message, colors and headline position. Do not open with the message everyone uses.
2. **Pick one idea from your own icon or product** and repeat it in every image: same shapes, same places, two or three colors. Test: cover the headline and logo. If the image could belong to another app, redraw it.
3. **Tell the story in images 1 to 3**: the result, how it is made, how it reaches the customer. Search may show only these.
4. **One idea per image.** One real screen and one headline of about five words. No badges, no small label above, no subtitle.
5. **Build a demo company.** Made-up company, people, places and clients, one job or project that runs through the whole set, and photos the owner has the right to use. If a screen looks weak, change the demo data and capture again. Never retype or recolor a screen.
6. **Capture from the production build** at the exact size, one theme, status bar set to 9:41 with full bars (command in section 9), or crop below the status bar.
7. **Hide no control.** Keep every button and field the app shows. When you crop a scrolling screen, do not cut through a button or a line of text.
8. **Show only what works.** A feature not verified on a device does not go in. Anything that needs the camera, the microphone or a live service comes from a real run.
9. **Count.** More than half of the set is the app in use, in each size.
10. **Second size.** Scale the artwork and extend the background. Capture again if text wraps differently.
11. **Review.** View images 1 to 3 at about 110 px wide beside the icon, on white and on black. Compare each screen with the running build. Ask someone who did not make the set to review it.

## 4. Header and search results images (optional)

They show on iOS 27 and iPadOS 27 or later [A8].

| Placement | Ratio | Pixels | Art safe area | Format |
| --- | --- | --- | --- | --- |
| Product page header | 21:9 | 3840 x 1646 | 1646 x 661 at x 1097, y 493 | PNG only |
| Search results | 3:2 | 1920 x 1280 to 3840 x 2560 | 2168 x 1030 at x 836, y 765, for the largest size | PNG, JPG, JPEG |
| Universal, for both | 16:9 | 5244 x 2950 | 1402 x 962 at x 1921, y 660 | PNG only |

Source [A9]. No alpha. Everything that matters stays inside the safe area; the rest is background and can be cropped. The origin of x and y is not stated. Inference: top left, because the header and search areas are then exactly centered. Confirm in Apple's templates, linked from [A2].

Video for the header or search: same pixels, 30 or 60 fps, 5 to 30 s, .mov, .m4v or .mp4. It loops. It is muted in search with no way to unmute, and starts muted on the product page [A9].

- **Header**: one clear idea for someone who has never seen the app [A2].
- **Search**: make the purpose obvious at a glance and show the interface [A2].
- **Cost of a search image**: events, previews and screenshots appear in search when there is no search image [A2]. Inference: one image then replaces the three-screenshot story. If images 1 to 3 are strong, launch without it and test it when there is traffic.
- Two dedicated images are easier to compose than one universal image, whose safe area is only 27% of the width (inference).
- First version: send the images in the same submission as the app version. After an approved version exists, they can be reviewed alone, with no new build [A10].
- No price, discount or unproven claim here either [A6, 2.3.14].
- Preview for iPhone and iPad and in each orientation in App Store Connect before you submit [A8].

## 5. App previews (optional)

| Item | Rule [A11] |
| --- | --- |
| Count | Up to 3 per device size and language |
| Pixels | 886 x 1920 or 1920 x 886 for every Duo, Dynamic Island and Face ID iPhone |
| Length and size | 15 to 30 s, up to 500 MB, up to 30 fps |
| Format | H.264 at 10 to 12 Mbps (.mov, .m4v, .mp4) or ProRes 422 HQ (.mov) |
| Audio | Stereo, 44.1 or 48 kHz |
| Poster frame | Default at 5 s; choose a better one |
| Processing | Up to 24 hours |
| Position | Before the screenshots; a different aspect ratio moves it to "A Closer Look" |

- Use only screen recording of the app; no hands, people or over-the-shoulder shots [A6, 2.3.4][A12].
- It plays muted by default, so carry the message with on-screen text [A12].
- Say in the video or its last frame when the app needs a sign-in or a subscription [A12].
- No prices, dates or seasons. Simple cuts and fades only [A12].

## 6. App icon

- 1024 x 1024 square with no rounded corners; the system applies the mask. A background layer is full bleed and opaque [A13].
- Icon Composer makes one layered icon for all devices and is Apple's recommended tool [A2].
- The icon ships in the build. A change needs a new version [A14].
- Check that it reads at store, Spotlight and Home Screen size [A2].

## 7. Custom product pages and tests (after release)

**Custom product pages** [A15]: up to 70 per app. Each can have its own screenshots, previews, promotional text, keywords and link. Each is reviewed. The app must be Ready for Distribution in at least one country. Keywords come from the latest approved version; give each page its own set. Pages show on iOS 15 and later; deep links need iOS 18. Metrics start after 5 first-time downloads. Method: one page per audience, with real screens and photos of that audience.

**Product page optimization** [A16][A17]: one test at a time, up to 3 treatments, up to 90 days. A running test cannot be changed, and a new app version during it can disturb the result. An alternate icon must already be in the published build. Wait for at least 90% confidence before you apply a treatment. Not available for custom product pages. Method: change one thing, use one treatment, and do not start with little traffic.

**In-App Events**: only for a real, dated event of a type Apple lists; metadata must be about the event, not the app in general [A6, 2.3.13]. "The app is out" is not an event (inference).

## 8. App Clip: worth it or not

| Worth it when | Not worth it when |
| --- | --- |
| One quick task is useful with no install and no account, or a demo sells the app [A18] | A web page already does the job, on every phone |
| People meet it at a place or a moment: a code on a table, a machine, a door | The task needs an account, a team or saved history |
| The native binary can stay small | It would be mostly web views or marketing, which Apple advises against [A18] |
| The full app has the same function, which Apple requires [A19] | It needs speech, photo library access or background upload, which do nothing in a clip [A19] |

- Uncompressed size: 10 MB up to iOS 15, 15 MB for iOS 16 [A19][A20]. 100 MB from iOS 17, but only for digital links, not for QR codes, NFC tags or App Clip Codes [A19][A20]. The developer page adds 25 MB for iOS 27.3 and later [A19]; the help page does not list it [A20].
- In-app purchase belongs in the full app [A19].
- Card image: 1800 x 1200 [A21].
- It is one more target to build, sign and review. React Native apps should measure the size before promising a clip (inference).

## 9. Check commands

Run on macOS. The first four were tested on 2026-12-23.

```bash
# name, width, height, alpha for a folder. Alpha must be "no".
for f in shots/*.png; do echo "$(basename "$f") $(sips -g pixelWidth -g pixelHeight -g hasAlpha "$f" | awk 'NR>1{printf "%s ",$2}')"; done

# remove an alpha channel (the picture must already have a solid background)
ffmpeg -v error -y -i in.png -pix_fmt rgb24 -frames:v 1 out.png

# one file
sips -g pixelWidth -g pixelHeight -g hasAlpha FILE.png

# options for the simulator status bar
xcrun simctl help status_bar

# clean status bar, then capture
xcrun simctl status_bar booted override --time 9:41 --dataNetwork wifi --wifiMode active --wifiBars 3 --cellularMode active --cellularBars 4 --batteryState charged --batteryLevel 100
xcrun simctl io booted screenshot shot.png
```

Before upload:

- [ ] Exact pixels and no alpha in both iPhone sizes.
- [ ] More than half of each set shows the app in use.
- [ ] No price, URL, award, other platform, real person or real address.
- [ ] Header and search content is inside the safe area in Apple's template and in the App Store Connect preview.
- [ ] Every screen matches the build that will be submitted.

## Sources

Read 2026-12-23 unless the line says otherwise.

- [A1] https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications
- [A2] https://developer.apple.com/app-store/asset-best-practices/
- [A3] https://developer.apple.com/help/app-store-connect/release-notes
- [A4] https://developer.apple.com/iphone-duo/prepare/
- [A5] https://developer.apple.com/help/app-review/guideline-reference/2-3-3-screenshots/
- [A6] https://developer.apple.com/app-store/review/guidelines/
- [A7] https://developer.apple.com/app-store/marketing/guidelines/
- [A8] https://developer.apple.com/help/app-store-connect/manage-app-information/manage-your-app-store-assets
- [A9] https://developer.apple.com/help/app-store-connect/reference/app-information/creative-assets-specifications
- [A10] https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-assets-from-asset-library
- [A11] https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications
- [A12] https://developer.apple.com/app-store/app-previews/
- [A13] https://developer.apple.com/design/human-interface-guidelines/app-icons
- [A14] https://developer.apple.com/help/app-store-connect/manage-app-information/add-an-app-icon (read 2026-12-22)
- [A15] https://developer.apple.com/help/app-store-connect/create-custom-product-pages/configure-multiple-product-page-versions
- [A16] https://developer.apple.com/app-store/product-page-optimization/
- [A17] https://developer.apple.com/help/app-store-connect/create-product-page-optimization-tests/overview-of-product-page-optimization
- [A18] https://developer.apple.com/design/human-interface-guidelines/app-clips
- [A19] https://developer.apple.com/documentation/appclip/choosing-the-right-functionality-for-your-app-clip
- [A20] https://developer.apple.com/help/app-store-connect/reference/app-uploads/maximum-build-file-sizes/
- [A21] https://developer.apple.com/help/app-store-connect/offer-app-clip-experiences/offer-a-default-app-clip-experience
