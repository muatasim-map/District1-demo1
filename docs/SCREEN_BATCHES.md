# Stitch screen and route index

The React PWA covers 01–57 using [the current route registry](../src/navigation/routes.ts). Use these numbers when older frame titles in the Stitch exports disagree. The 62-frame Stitch canvas also includes design variants and supporting frames. For example, Arabic uses the same app routes as English, while the expired membership screen shares a route with My Membership.

Open stateful screens from their parent flow. A fresh deep link into checkout, an entry pass or a booking change may require a draft, a paid booking or a selected session.

Route guards to expect when testing:

- `#verification`, `#profile` and `#welcome` return to `#sign-in` unless the sign-in flow has started.
- Routes marked `auth: true` in the registry (membership checkout, activation, card, usage, renew and invoice; edit profile, change number and notification settings) need a signed-in session.
- `#booking-confirmed`, `#entry-pass` and `#invoice` show a "paid bookings only" notice until a payment completes.
- `#repeat-weekly` and `#review-weekly` ask for a Padel time first if no slot is selected.

The [design audit](DESIGN_AUDIT.md) lists each batch's artwork file, what has been checked against Stitch, and the deliberate differences to keep.

## 01–09 · Onboarding

[Feature implementation](../src/features/onboarding/OnboardingScreens.tsx)

| Frame | Screen | Hash route |
|---|---|---|
| 01 | Splash | `#splash` |
| 02 | Language Selection | `#language` |
| 03 | Onboarding — Your Arena | `#your-arena` |
| 04 | Onboarding — Book. Play. Repeat. | `#book-play-repeat` |
| 05 | Onboarding — Every Game Connects | `#every-game-connects` |
| 06 | Login and Registration | `#sign-in` |
| 07 | OTP Verification | `#verification` |
| 08 | Complete Your Profile | `#profile` |
| 09 | Account Created | `#welcome` |

Check invalid and valid OTP, terms gating, guest entry and the single highlighted Explore District1 action to Home.

## 10–14 · Discovery

[Feature implementation](../src/features/sports/index.tsx)

| Frame | Screen | Hash route |
|---|---|---|
| 10 | Home — District 1 | `#home` |
| 11 | Choose Your Sport | `#sports` |
| 12 | Football Arena Details | `#football` |
| 13 | Padel Pavilion Details | `#padel` |
| 14 | Badminton Courts Details | `#badminton` |

Compare signed-in and guest Home. Open each sport, test gallery and notes, and verify Check Availability opens the matching selector.

## 15–22 · Availability and recurring

[Feature implementation](../src/features/booking/index.tsx)

| Frame | Screen | Hash route |
|---|---|---|
| 15 | Padel Availability (Day) | `#padel-day` |
| 16 | Weekly Availability | `#padel-week` |
| 17 | List Availability | `#padel-list` |
| 18 | Expanded Calendar | `#booking-calendar` |
| 19 | Badminton Availability | `#badminton-day` |
| 20 | Football Pitch Selection | `#football-pitch` |
| 21 | Recurring Booking Setup | `#repeat-weekly` |
| 22 | Recurring Series Review | `#review-weekly` |

Switch Padel Day, Week and List with a selection. Close the calendar back to its opener. Check football overlap and badminton maintenance. Skip the sample recurring conflict and verify included dates and totals.

## 23–31 · Checkout and documents

[Feature implementation](../src/features/checkout/index.tsx)

| Frame | Screen | Hash route |
|---|---|---|
| 23 | Booking Review | `#booking-review` |
| 24 | Guest Booking Details | `#guest-details` |
| 25 | Payment Method | `#payment-method` |
| 26 | Payment Processing | `#payment-processing` |
| 27 | Payment Failed | `#payment-failed` |
| 28 | Reservation Expired | `#reservation-expired` |
| 29 | Booking Confirmed | `#booking-confirmed` |
| 30 | Digital QR Entry Pass | `#entry-pass` |
| 31 | Invoice & Receipt | `#invoice` |

Pay for a single and a recurring booking. Verify references, slot details, totals and VAT through confirmation, pass and invoice. Enter guest details, try failure and expiry, and check document return navigation.

## 32–38 · My Games and booking changes

[Feature implementation](../src/features/games/index.tsx)

| Frame | Screen | Hash route |
|---|---|---|
| 32 | My Games | `#my-games` |
| 33 | Booking Details | `#booking-details` |
| 34 | Reschedule Booking | `#reschedule-booking` |
| 35 | Review Changes | `#review-changes` |
| 36 | Booking Rescheduled | `#booking-rescheduled` |
| 37 | Review Cancellation | `#review-cancellation` |
| 38 | Booking Cancelled & Refund Status | `#booking-cancelled` |

Check Upcoming, Completed and Cancelled. Open booking details, reschedule a fresh D1-1001 to 20 December at the same time, then verify Home, My Games and the pass. In a separate run cancel it and check the refund timeline and voided pass.

## 39–47 · Arena Pro

[Feature implementation](../src/features/membership/index.tsx)

| Frame | Screen | Hash route |
|---|---|---|
| 39 | Membership Discovery | `#membership-discover` |
| 40 | Membership Plan | `#membership-plan` |
| 41 | Membership Checkout | `#membership-checkout` |
| 42 | Membership Activated | `#membership-activated` |
| 43 | My Membership | `#membership` |
| 44 | Digital Membership Card | `#membership-card` |
| 45 | Membership Usage History | `#membership-usage` |
| 46 | Renew Membership | `#membership-renew` |
| 47 | Membership Expired | `#membership` |

Try an account with the seeded plan, one without a plan and one with an expired plan. Check purchase, credential, usage, invoice and renewal. Screen 47 is a state of screen 43. The supporting invoice has its own unnumbered route, `#membership-invoice`.

## 48–57 · Account and support

[Feature implementation](../src/features/account/index.tsx)

| Frame | Screen | Hash route |
|---|---|---|
| 48 | My Profile | `#my-profile` |
| 49 | Edit Personal Information | `#edit-profile` |
| 50 | Change Mobile Number | `#change-number` |
| 51 | Notification Centre | `#notifications` |
| 52 | Notification Settings | `#notification-settings` |
| 53 | Payments & Invoices | `#payments` |
| 54 | Language Preferences | `#language-settings` |
| 55 | Privacy & Account | `#privacy` |
| 56 | About District 1 | `#about` |
| 57 | Help & Contact | `#help` |

Check profile edits, mobile change through OTP, notification and payment destinations, and language persistence across reload. Then check About and Help links.

## Mobile review

Use 390 × 844 in English and Arabic. Scroll each affected page and confirm that the sticky controls clear the content, the primary action has a working destination and back returns to the expected context. In RTL, check alignment, mirrored navigation and the reading order of time ranges, prices, phone numbers and booking references.
