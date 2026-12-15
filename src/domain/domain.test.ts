import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  BADMINTON_MAINTENANCE_COURT,
  CLOSED_DATES,
  DATE_START,
  addPaidBooking,
  applyCancellation,
  applyMemberRates,
  applyReschedule,
  buildSeries,
  businessDaysAfter,
  cancellationQuote,
  category,
  createDraft,
  cycleBalance,
  cycleEnd,
  emptyStore,
  firstName,
  footballRate,
  footballZone,
  initials,
  invoiceIdFor,
  isValidEmail,
  isValidMobile,
  listAvailableSlots,
  memberPrice,
  nextReference,
  overlapsFootballBlock,
  proposeReschedule,
  purchaseMembership,
  refundPercent,
  rescheduleOptions,
  reviewSeries,
  selectedRate,
  seriesAlternatives,
  slots,
  switchCourtSlot,
  transactionsFor,
  upcomingEntries,
  vatSplit,
  withMemberSamples,
} from './index'

describe('domain/venue', () => {
  it('computes padel and badminton availability rules', () => {
    const padelC0 = slots({ sport: 'padel', date: DATE_START, court: 0, duration: 60 })
    assert.equal(padelC0[0].status, 'Available')
    assert.equal(padelC0[1].status, 'Maintenance')
    assert.equal(padelC0[3].status, 'Held')
    assert.equal(padelC0[4].status, 'Booked')

    const maintCourt = slots({ sport: 'badminton', date: DATE_START, court: BADMINTON_MAINTENANCE_COURT, duration: 60 })
    assert.ok(maintCourt.every(s => s.status === 'Maintenance'))

    const closed = slots({ sport: 'padel', date: CLOSED_DATES[0], court: 0, duration: 60 })
    assert.ok(closed.every(s => s.status === 'Maintenance'))
  })

  it('enforces football format overlap and pricing rules', () => {
    assert.equal(overlapsFootballBlock('18:00', 60), false)
    assert.equal(overlapsFootballBlock('19:30', 60), true)
    assert.equal(overlapsFootballBlock('20:00', 60), true)

    assert.equal(
      footballZone({ date: DATE_START, time: '20:00', duration: 60, format: 'Full Pitch' }, { id: 'north' }).selectable,
      false
    )
    assert.equal(
      footballZone({ date: DATE_START, time: '18:00', duration: 60, format: 'Full Pitch' }, { id: 'north' }).selectable,
      true
    )
    assert.equal(
      footballZone({ date: DATE_START, time: '20:00', duration: 60, format: '7-a-side' }, { id: 'southwest' }).status,
      'Overlap blocked'
    )
    assert.equal(
      footballZone({ date: DATE_START, time: '18:00', duration: 60, format: '5-a-side' }, { id: 'southeast' })
        .selectable,
      true
    )

    assert.equal(footballRate({ format: 'Full Pitch', duration: 60 }), 560)
    assert.equal(footballRate({ format: '7-a-side', duration: 60 }), 483)
    assert.equal(footballRate({ format: '5-a-side', duration: 90 }), 420)
    assert.equal(
      selectedRate({
        sport: 'padel',
        court: 0,
        date: DATE_START,
        duration: 60,
        time: '19:00',
        format: '7-a-side',
        zone: '',
      }),
      200
    )
  })

  it('preserves open time or reports next slot on switchCourtSlot and lists sorted slots', () => {
    const base = { ...createDraft('padel', 0), date: DATE_START, time: '19:00' }
    const kept = switchCourtSlot(base, 1)
    assert.equal(kept.draft.court, 1)
    assert.equal(kept.draft.time, '19:00')
    assert.equal(kept.notice, null)

    // On padel court 0, 17:00 (index 3) is Held and 18:00 (index 4) is Booked -> next open is 19:00
    const shifted = switchCourtSlot({ ...createDraft('padel', 1), date: DATE_START, time: '17:00' }, 0)
    assert.equal(shifted.draft.court, 0)
    assert.equal(shifted.draft.time, '')
    assert.deepEqual(shifted.notice, { time: '17:00', court: 0, nextTime: '19:00' })

    const evening = listAvailableSlots(base, DATE_START, 'all', 'Evening')
    assert.ok(evening.length > 0)
    assert.ok(evening.every(slot => slot.status === 'Available' && slot.time >= '18:00'))
  })
})

describe('domain/bookings', () => {
  it('calculates VAT split and 12-hour cancellation refund policy', () => {
    assert.deepEqual(vatSplit(200), { total: 200, net: 173.91, vat: 26.09 })
    assert.equal(refundPercent({ date: '2026-12-19', time: '19:00' }, '2026-12-19T07:00'), 100)
    assert.equal(refundPercent({ date: '2026-12-19', time: '19:00' }, '2026-12-19T07:01'), 0)
  })

  it('skips Friday and Saturday when computing business days', () => {
    // 2026-12-17 is Thursday; +1 business day skips Fri 18 & Sat 19 -> Sunday 2026-12-20
    assert.equal(businessDaysAfter('2026-12-17', 1), '2026-12-20')
  })

  it('replaces sample D1-1001 on checkout and categorizes bookings', () => {
    const memberStore = withMemberSamples(emptyStore(), 'active')
    assert.equal(nextReference(memberStore.bookings, false), 'D1-1001')
    assert.equal(nextReference(memberStore.bookings, true), 'SR-1001')

    const updated = addPaidBooking(
      memberStore,
      {
        sport: 'padel',
        title: 'padel',
        sessions: [{ date: '2026-12-20', time: '19:00', duration: 60, court: 0, amount: 170 }],
      },
      { reference: 'D1-1001', method: 'apple', paidAt: '2026-12-14T10:00' },
      false
    )
    assert.equal(updated.bookings[0].sample, false)
    assert.equal(category(updated.bookings[0]), 'upcoming')
    assert.ok(upcomingEntries(updated.bookings).length >= 1)
  })

  it('builds and reviews weekly series with closed-date conflicts and court alternatives', () => {
    const draft = { ...createDraft('padel', 0), date: DATE_START, time: '17:00' }
    const items = buildSeries(draft, 3)
    assert.equal(items.length, 3)
    assert.equal(items[0].date, '2026-12-19')
    assert.equal(items[1].date, '2026-12-26')

    // Inject a closed date conflict on 2026-12-25 and a Held-slot conflict on court 0 at 17:00
    const withConflict = [
      { ...items[0], time: '19:00' },
      { ...items[1], date: CLOSED_DATES[0], id: CLOSED_DATES[0], time: '19:00' },
      { ...items[2], date: '2026-12-26', id: '2026-12-26' },
    ]
    const reviewed = reviewSeries(draft, withConflict)
    assert.equal(reviewed.unresolved, true)
    assert.equal(seriesAlternatives(draft, withConflict[1]).length, 0)
    assert.deepEqual(seriesAlternatives(draft, withConflict[2]), [1])

    const resolved = reviewSeries(draft, [
      withConflict[0],
      { ...withConflict[1], skipped: true },
      { ...withConflict[2], court: 1 },
    ])
    assert.equal(resolved.unresolved, false)
    assert.equal(resolved.included.length, 2)
    assert.equal(resolved.total, 400)
    assert.deepEqual(vatSplit(resolved.total), { total: resolved.total, net: resolved.net, vat: resolved.vat })
  })

  it('proposes valid reschedules, enforces 12h & conflict rules, and matches cancellation quotes', () => {
    const store = withMemberSamples(emptyStore(), 'active')
    const booking = store.bookings[0]
    const proposal = proposeReschedule(store, booking, 0)
    assert.notEqual(proposal.date, booking.sessions[0].date)

    const options = rescheduleOptions(store, booking, 0, {
      ...proposal,
      date: booking.sessions[0].date,
    })
    assert.ok(options.some(option => option.current))

    const reschedStore = applyReschedule(store, proposal, 170, {
      standard: 200,
      memberCycle: booking.sessions[0].memberCycle,
    })
    assert.equal(reschedStore.lastChange?.to.date, proposal.date)

    const quote = cancellationQuote(booking, [0], '2026-12-14T10:00')
    assert.equal(quote.full, true)
    assert.equal(quote.refund, booking.sessions[0].amount)
    const cancelled = applyCancellation(store, booking.reference, [0], 'Change of plans')
    assert.equal(cancelled.bookings.find(b => b.reference === booking.reference)?.refunds.at(-1)?.amount, quote.refund)
  })
})

describe('domain/membership', () => {
  it('computes 15% member discount, cycle end dates, and credit allocation', () => {
    assert.equal(memberPrice(200), 170)
    assert.equal(cycleEnd('2026-12-14'), '2027-01-13')

    const store = withMemberSamples(emptyStore(), 'active')
    const current = store.membership!.cycles[0]
    assert.equal(cycleBalance(store.bookings, current).left, 6)

    const priced = applyMemberRates(store, [
      { date: '2026-12-20', time: '19:00', duration: 60, court: 0, amount: 200 },
      { date: '2027-01-05', time: '19:00', duration: 60, court: 0, amount: 200 },
    ])
    assert.equal(priced[0].amount, 170)
    assert.equal(priced[0].memberCycle, current.id)
    assert.equal(priced[1].amount, 200)
    assert.equal(priced[1].memberCycle, undefined)
  })

  it('queues renewal for active membership and starts today for new purchase', () => {
    const active = withMemberSamples(emptyStore(), 'active')
    const renewed = purchaseMembership(active, 'mada')
    assert.equal(renewed.memberLast?.queued, true)
    assert.equal(renewed.membership?.cycles.at(-1)?.start, '2027-01-01')

    const fresh = purchaseMembership(withMemberSamples(emptyStore(), 'none'), 'apple')
    assert.equal(fresh.memberLast?.queued, false)
    assert.equal(fresh.membership?.cycles[0].start, '2026-12-14')
  })
})

describe('domain/account & transactions', () => {
  it('validates Saudi mobile numbers, emails, and initials', () => {
    assert.equal(isValidMobile('552144812'), true)
    assert.equal(isValidMobile('452144812'), false)
    assert.equal(isValidEmail('player@district1.sa'), true)
    assert.equal(isValidEmail('bad-email'), false)
    assert.equal(firstName('  Muatasim Ahmed  '), 'Muatasim')
    assert.equal(initials('Muatasim Ahmed'), 'MA')
  })

  it('builds ledger transactions and invoice IDs', () => {
    assert.equal(invoiceIdFor('D1-1001'), 'INV-2026-1001')
    assert.equal(invoiceIdFor('SR-1001'), 'INV-2026-SR1001')
    const store = withMemberSamples(emptyStore(), 'active')
    const txns = transactionsFor(store)
    assert.ok(txns.some(item => item.source === 'membership'))
    assert.ok(txns.some(item => item.kind === 'refund'))
  })
})
