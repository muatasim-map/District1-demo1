# District 1 client demo

District 1 is a mobile-first React and Vite PWA for a sports arena in Jubail, Saudi Arabia. The app covers **Stitch screens 01–57** and a supporting membership invoice route. English and Arabic RTL are available. Authentication, bookings, payments, refunds, passes and invoices use demo data.

## Run locally

Use Node.js 22.12+ or 24 LTS. Open the URL printed by Vite.

```powershell
npm ci
npm run dev
```

For installability and offline checks, use the production build. Claude Code's `district1-preview` launch configuration serves the built `dist` folder on port 4173.

```powershell
npm run build
npm run preview -- --port 4173 --strictPort
```

## Client walkthrough

1. **Enter the demo.** Start at [Splash](http://localhost:4173/#splash). Choose English or Arabic and continue through onboarding. Enter `552144812` with the displayed `+966` prefix, use OTP `482901`, and enter `Muatasim Ahmed`. Accept the demo terms, create the account and tap **Explore District1**. **Continue as Guest** also opens Home.
2. **Manage the featured booking.** In the signed-in demo, open **My Games** or **Booking Details** on Home. The sample booking is `D1-1001`, Padel Court 01 (Panoramic), Saturday 19 December 2026, 19:00–20:00, Apple Pay, **SAR 200.00** including VAT. Open the entry pass or invoice. Reschedule to Sunday 20 December at 19:00 to show a zero-price-difference change. In a fresh run, cancel the booking to show a full simulated refund and a voided pass.
3. **Book a court.** From Home, tap **Book Your Game**, choose Padel and open availability. Select 19 December, Court 01, 60 minutes and 19:00. Review the selection, accept the terms and complete the simulated payment. Guests also enter a name, mobile and email. Open the QR pass and download the sample invoice. Use a fresh guest session or the `none` membership switch for **SAR 200.00**. A fresh active member with a credit pays **SAR 170.00** in the simulation.
4. **Book weekly.** With the same slot selected, tap **Repeat weekly**, set the count to three and skip the unavailable 2 January occurrence. The weekly review shows **SAR 400.00** for the two included sessions. Booking Review applies any available Arena Pro credits, bringing the total to **SAR 340.00** when both dates qualify. Complete checkout and open the pass for each included session.
5. **Explore membership and account.** Open **Membership** for the Arena Pro card, usage history and renewal. Open **Profile** for personal details, notifications, payments and invoices, language preferences and help.

The demo reference date is **14 December 2026**. Start independent runs in a fresh browser session or clear the site's session data. Language is saved separately.

## Demo switches

Place the query string before the route hash and use the same origin throughout a walkthrough.

| Scenario | Preview link | Expected result |
|---|---|---|
| Failed payment | [Padel with failure](http://localhost:4173/?demoPayment=failed#padel) | The first payment attempt fails. Retry or change method to continue. |
| Expired reservation | [Padel with expiry](http://localhost:4173/?demoPayment=expired#padel) | The first payment attempt expires the hold. Return to availability and choose a slot. |
| No membership | [Sign in without Arena Pro](http://localhost:4173/?demoMembership=none#sign-in) | Open Membership Discovery and try a first purchase. |
| Expired membership | [Sign in with an expired plan](http://localhost:4173/?demoMembership=expired#sign-in) | Open the expired plan and try renewal. |

Use fictional contact details. See [demo storage and integrations](docs/PROJECT_CONTEXT.md#demo-storage-and-integrations) for the current guest receipt behavior.

## Maintainer handoff

- [Claude Code entry point](CLAUDE.md) and [agent instructions](AGENTS.md)
- [Project context and demo rules](docs/PROJECT_CONTEXT.md)
- [Screen and route index](docs/SCREEN_BATCHES.md)
- [PWA and Vercel runbook](docs/PWA_VERCEL_TASKS.md)
