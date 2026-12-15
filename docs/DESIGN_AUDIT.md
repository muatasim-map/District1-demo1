# Stitch design audit

A record of the screen-by-screen comparison between the Stitch HTML exports and the app. Each batch was checked for missing SVG artwork, card treatments, typography and states. Read this before a visual change so you don't undo an intentional difference or re-open a settled question.

## How artwork is organised

Stitch draws decorative artwork as inline SVG. The app keeps it as React components with the source `viewBox`, colours, opacities and dash patterns unchanged, so it can move to `react-native-svg` later.

| Batch | Artwork file | Main pieces |
|---|---|---|
| 01–09 | [onboarding.tsx](../src/assets/illustrations/onboarding.tsx) | Splash rings, arcs and ticks, brand tile, arena brackets, padel court lines and ball trajectory, OTP phone, profile card mark, welcome emblem |
| 10–14 | [venue.tsx](../src/assets/illustrations/venue.tsx) | Home hero brackets and court-arc watermark, ticket perforation, sport-card marks, detail hero brackets, football formats, padel and badminton courts |
| 15–22 | [booking.tsx](../src/assets/illustrations/booking.tsx) | Padel and badminton map courts, map watermarks, football pitch surface, overlap hatch, recurrence illustration, series court marks and credential art, conflict icon |
| 23–31 | [checkout.tsx](../src/assets/illustrations/checkout.tsx) | Photo tick, member card art, guest ring, summary ring, Apple Pay and Mastercard marks, processing, failed, expired and confirmed emblems, ticket and pass bands, invoice rings, perforation |
| 32–38 | Inline in [games.jsx](../src/games.jsx) | Court backdrops, sport glyphs, item backdrops, empty state, reschedule and cancel emblems, padel court map |
| 39–47 | Inline in [membership.jsx](../src/membership.jsx) | Card art, embossed symbol, brackets, benefit icons, activation and expired emblems, renewal arrow, QR card net |
| 48–57 | [account.tsx](../src/assets/illustrations/account.tsx) | Account and support artwork |

The brand symbol path and dot live in [brand.tsx](../src/assets/brand.tsx) (`MARK_PATH`, `MARK_DOT`). Reuse them; don't copy the path again.

Pattern IDs (`padel-grain`, `badm-floor`, `rec-matte` and similar) can repeat when the same art renders twice on a page. The definitions are identical, so this is harmless on the web. Give them unique IDs when porting to native.

## Batch status

| Batch | Result | Checked in browser |
|---|---|---|
| 01–09 Onboarding | Artwork rebuilt from the exports; Exo font added for the wordmark | All nine in English; 04, 05 and 06 in Arabic |
| 10–14 Discovery | Artwork rebuilt; Book button in the bottom nav raised to the design's 48 px circle | All five in English, signed out |
| 15–22 Availability | Artwork rebuilt; slot cards, period cards, list rows and calendar restyled | 15, 16, 17, 19, 20, 21, 22 in English |
| 23–31 Checkout | Artwork rebuilt; two bugs fixed (see below) | 23, 24, 25, 26, 29, 30, 31 as a guest in English |
| 32–38 My Games | Already matched the exports; no change | 32 in English |
| 39–47 Arena Pro | Already matched the exports. One fix: the usage list no longer shows "−SAR 0.00" when there are no sessions | All nine in English, as a new member (39–45), the seeded member (43, 45, 46) and an expired member (47) |
| 48–57 Account | Verified against the exports in English and Arabic | All ten |

### Bugs fixed during the audit

- **31 Invoice:** the "Arena Pro member rate" line was lime on white paper. It now uses dark green.
- **27 Payment failed:** a "Guest Rate" pill showed for signed-in members. Screen 27 no longer shows the pill, and the "review your booking first" guard shows it only for guests.

### Not yet checked in the browser

- Any batch in Arabic beyond 04, 05, 06 and 48–57.
- 18 (calendar sheet) and 28 (reservation expired) after the restyle.
- 27 after the restyle: the layout was confirmed from page measurements because the preview pane returned a stale frame.
- Home's upcoming-pass ticket and membership card, which only render when signed in.

## Deliberate differences

Keep these unless the client decides otherwise.

| Screen | Design | App | Why |
|---|---|---|---|
| 02 | Arabic option set left-to-right | Right-to-left | Correct for Arabic |
| 06 | "We'll send a 6-digit verification code via SMS"; Continue always lime | Demo helper text; Continue dims until the number is valid | Demo sign-in and validation |
| 08 | Name pre-filled | Name empty with a placeholder | The name is entered during sign-up |
| 10, 48 | Profile photo | Initials | The Stitch photos sit behind a Google sign-in |
| 11 | Padel "From SAR 215" | SAR 200 | 215 appears only once in the design; 200 everywhere else |
| 17 | About three slots per day | Every available slot | The list is driven by real availability |
| 18 | "Full" days | Not shown | The sample data has no fully booked state |
| 21 | Bottom sheet over the week view | Full page | Larger structural change, not yet done. Screen 18 is already a draggable bottom-sheet dialog ([sheetDrag.ts](../src/ui/sheetDrag.ts)). |
| 25 | "Encrypted" pill | "Demo" pill | Payments are simulated |
| 30 | Title "COURT 01" | "Court 01 · Panoramic Glass" | Keeps the court name visible |
| 30 | Plain scan instruction | Says "demo pass" | Simulated pass |
| 31 | "Tax Invoice" | "Sample Tax Invoice" | Simulated invoice |
| 32 | Football and badminton under "Later this week" | Whatever the sample store holds | Data-driven |
| 34 | Badge "Standard" | "Free change" | States the no-fee policy plainly |
| 53, 56 | Design rows and counts | Data-driven rows and counts | Data-driven |
| 41 | "Encrypted" pill; terms box ticked | "Encrypted" pill; terms box starts unticked and gates Pay | Explicit consent before a purchase |
| 41, 42, 44 | Activation 1 Dec, valid to 31 Dec | First purchase starts on the demo date (14 Dec) and runs one month | Demo membership rules |
| 47 | Full-screen state with no bottom nav | Keeps the bottom nav | Screen 47 is a state of the Membership tab |

Photography in the exports also sits behind a Google sign-in, so every screen uses local images from `public/assets/`.

## Auditing a batch

1. Paste the Stitch HTML for the batch. Extract only the `<body>` markup; the Tailwind config is the same on every page.
2. List every `<svg>` and compare its paths, `viewBox`, colours, opacity and dash pattern with the artwork file for that batch.
3. Compare cards, pills, perforations, watermarks and type sizes. The token colours are in [tokens.ts](../src/design/tokens.ts).
4. Port missing art into the batch's artwork file, then wire it in the screen and add CSS.
5. Run typecheck, the i18n check and the build. Check the screens at 390 × 844 in English and Arabic, through the normal flow.
6. Update this file: the batch status, anything not checked in the browser, and any new deliberate difference.
