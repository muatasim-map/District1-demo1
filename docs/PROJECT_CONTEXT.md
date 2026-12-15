# District 1 project context

District 1 is the customer-facing name for the sports arena in Jubail, Saudi Arabia. The app is a client demo built from Google Stitch designs. The working PWA covers 57 numbered frames with shared English and Arabic RTL routes.

## Engineering map

| Change area | Start here | Check downstream |
|---|---|---|
| Layout, navigation or imagery | Match the task to the [screen index](SCREEN_BATCHES.md), then open the feature component and its CSS. Shared app transitions live in [App.tsx](../src/app/App.tsx) and [AppContext.tsx](../src/app/AppContext.tsx). | Test the entry route, back destination, shared components and the guest and signed-in variants when they use the same UI. |
| Courts, slots and recurring bookings | [features/booking](../src/features/booking/index.tsx) owns the draft and recurring conflict selection. [venue.ts](../src/domain/venue.ts) supplies court availability and rates. | Check Day, Week and List selection, then the dates and prices in Booking Review. Checkout applies the final demo member discount per session. |
| Payment, entry and invoice | [AppContext.tsx](../src/app/AppContext.tsx) prepares the draft. [features/checkout](../src/features/checkout/index.tsx) consumes it and reports the simulated receipt. `addPaidBooking` in [bookings.ts](../src/domain/bookings.ts) adds the confirmed booking. | Confirm that My Games, the entry pass and the invoice refer to the accepted sessions. Check failed and expired holds from the payment screen. |
| Booking changes and refunds | [features/games](../src/features/games/index.tsx) owns the review screens. `applyReschedule` and `applyCancellation` in [bookings.ts](../src/domain/bookings.ts) update the shared store on confirmation. | Verify the selected booking reference and session index. Check Home, My Games, Booking Details, entry pass and refund status after the change. |
| Account, membership and locale | [membership.ts](../src/domain/membership.ts) owns demo plan cycles and credit rules. [account.ts](../src/domain/account.ts) owns the profile and language persistence. [i18n](../src/i18n/index.ts) handles translated rendering. | Check both languages and whether the state should follow the current tab or survive a new session. |

Stateful routes use the draft or a stored booking reference and session index. Opening a pass from Booking Details also sets the document selection. Reproduce those screens through their owning flow so a missing selection does not get mistaken for a screen defect.

## Demo rules and sample booking

These values describe the current simulation. Use the client's approved requirements when implementing production policy.

| Item | Demo behavior |
|---|---|
| Venue | Football has full-pitch, 7-a-side and 5-a-side options. Padel has two glass courts. Badminton has three courts with Court 03 in maintenance. |
| Prices | Sports discovery starts at SAR 280 for football, SAR 200 for padel and SAR 110 for badminton. Individual slots and durations use the rates in [venue data](../src/domain/venue.ts). |
| Featured booking | `D1-1001`, Padel Court 01 (Panoramic), Saturday 19 December 2026, 19:00–20:00, Gate B, Apple Pay. SAR 200.00 includes SAR 173.91 net and SAR 26.09 VAT. The demo entry pass shows gate access starting 15 minutes before play. |
| Demo calendar | Reference date 14 December 2026, first bookable date 19 December 2026. The weekly demo beginning 19 December has a conflict on 2 January 2027. |
| Changes | Rescheduling moves one session at a time. A same-price move requires no extra payment. A higher rate produces a simulated extra charge and a lower rate produces a simulated refund. |
| Cancellations | The refund is 100% at least 12 hours before start and 0% inside that window. A series supports cancelling one session or that session and later ones. Refunds with a payout stay in Processing in the demo. |

### Arena Pro

Arena Pro costs SAR 230 including VAT, with ten sessions eligible for a 15% discount during a one-month cycle. The seeded account (`AP-008492`) has six of ten credits remaining through 31 December 2026. A first purchase starts 14 December and runs through 13 January 2027. Renewing the seeded active plan queues 1–31 January 2027.

Checkout applies the discount per session when a cycle covers its date and a credit remains. A standard SAR 200 slot becomes SAR 170 with a credit. Availability and the weekly review can show standard prices before checkout applies membership rates. An eligible cancellation restores a credit. A rescheduled discounted session keeps the rate only when the new date is covered and the rules allow the credit to carry. See [membership rules](../src/domain/membership.ts) and [booking rules](../src/domain/bookings.ts).

## Demo storage and integrations

| Location | Data |
|---|---|
| `sessionStorage` / `district1.account` | Signed-in demo identity, preferences and contact fields |
| `sessionStorage` / `district1.games` | Sample and paid bookings, membership, selected records and read notification state. The serializer strips booking contact details. |
| `sessionStorage` / `district1.checkout` | Current checkout draft and completed receipt. The current paid guest receipt can contain the guest's submitted contact details in this key. |
| `localStorage` / `district1.lang` | Language preference |
| Memory | In-progress guest form and the optional profile photo |

Use fictional data. OTP, payments and refunds are simulated. QR payloads and invoices are for the client demo. Browser features handle sharing and PDF or calendar downloads. Maps and contact links open external apps or services.

## Design and source details

- Near-black `#0B0D0E`, electric lime `#C5FF41`, brand green `#0F2417` and olive `#2A381D`. The app uses local Sofia Sans Condensed, Inter, Source Code Pro, Exo and IBM Plex Sans Arabic.
- Venue and onboarding imagery comes from `public/assets/`, including the Stitch Home aerial, the football export image and local Padel and Badminton photos. The app falls back to initials when a profile photo is absent. Use the supplied originals where available and disclose substitutions during a visual audit.
- The Home and Choose Your Sport cards share `SportTile` and use generated sports photography with cool-white lighting in `public/assets/*-cinematic.webp`. The set pairs an empty football pitch with a padel racket close-up and a wide badminton action shot. The venue-detail gallery and booking cards have separate image references.
- The numbered Payment Processing screen (26) is based on the checkout flow. The provided Stitch export for that screen was an error page.
- Screen 07 uses a demo OTP, and screen 08 starts with an empty name field. The app labels payment and invoice artifacts as simulated or sample. Slot lists can show more entries than the design snapshot.
- The full list of intentional differences from Stitch, with reasons, is in the [design audit](DESIGN_AUDIT.md#deliberate-differences).

## Demo access

| Need | How |
|---|---|
| Sign in | Any 9-digit mobile starting with 5 (for example `552144812`), OTP `482901`, then a name and the terms box |
| Guest | **Continue as Guest** on sign-in, or open `#home` in a fresh session |
| Reset | Clear the site's session storage, or open a new private window. Language is kept in local storage. |
| Scenarios | `?demoPayment=failed`, `?demoPayment=expired`, `?demoMembership=none`, `?demoMembership=expired`, placed before the hash |

## Native migration readiness

The React Native move (planned with the `expo-web-to-native` skill) is future work. These parts were written to carry over:

| Area | State |
|---|---|
| Routes | [routes.ts](../src/navigation/routes.ts) holds one name per screen with its Stitch number, area and tab. Map each name to a stack screen. |
| Domain | `src/domain/` is plain TypeScript with no DOM access. |
| Platform | [platform/index.ts](../src/platform/index.ts) wraps storage, sharing, clipboard, file save, external links and photo picking. Each export names its native replacement. |
| i18n | `t()`, `tNodes()` and `ltr()` in [i18n](../src/i18n/index.ts) have no DOM dependency. Arabic needs `I18nManager` for RTL on native. |
| Artwork | SVG components keep plain attributes for `react-native-svg`. Patterns need `<Pattern>`, and `<text>` in the Apple Pay mark needs a loaded font. |
| Web-only | CSS files, `src/pwa/` (install banner, update prompt, edge-swipe back), `jspdf` invoice export, `qrcode` data URLs, and the `<dialog>` bottom sheet with drag-to-close used by the calendar. |

Source comments refer to `docs/native-migration.md` and `docs/svg-inventory.md`. Neither file exists yet; write them as part of the migration.

## Open work

- ESLint has its packages installed but no config file.
- Several screens are still `.jsx` (`sports`, `booking`, `checkout`, `games`, `membership`, onboarding).
- The browser checks listed under "Not yet checked" in the [design audit](DESIGN_AUDIT.md#not-yet-checked-in-the-browser).
- A bottom-sheet version of screen 21 (screen 18 already uses one).
