// District 1 demo booking store: account bookings, reschedules, cancellations and refunds.
// Everything here is simulated sample data. Pure functions over Store: no React, DOM or copy.
import { storage } from '../platform'
import type { Booking, PaymentMethod, PendingChange, Refund, Session, Store } from './types'
import { PADEL_COURTS, sessionOptions, slots } from './venue'
import type { Draft, MemberRule, Sport } from './venue'
import { mins } from './format'
import type { MemberKind } from './types'

export const DEMO_TODAY = '2026-12-14'
const STORE_KEY = 'district1.games'

export const addDays = (date: string, n: number) =>
  new Date(Date.parse(date + 'T12:00:00Z') + n * 86_400_000).toISOString().slice(0, 10)

// Demo clock: the sample calendar is 14 December 2026; the time of day follows the device.
export function demoStamp(): string {
  const now = new Date()
  return DEMO_TODAY + 'T' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0')
}
const stampMinutes = (stamp: string) => Date.parse(stamp.slice(0, 16) + ':00Z') / 60000
export const hoursBefore = (session: Pick<Session, 'date' | 'time'>, stamp = demoStamp()) =>
  (stampMinutes(session.date + 'T' + session.time) - stampMinutes(stamp)) / 60
// Matches the booking review policy: full refund 12 hours or more before; none within 12 hours.
export const refundPercent = (session: Pick<Session, 'date' | 'time'>, stamp?: string) =>
  hoursBefore(session, stamp) >= 12 ? 100 : 0

export function businessDaysAfter(date: string, count: number) {
  let day = date,
    left = count
  while (left > 0) {
    day = addDays(day, 1)
    const weekday = new Date(day + 'T12:00:00Z').getUTCDay()
    if (weekday !== 5 && weekday !== 6) left--
  }
  return day
}

const member = (standard: number) => ({ standard, memberCycle: 'C-2026-12' })
const confirmed = (
  date: string,
  time: string,
  court: number,
  amount: number,
  extra: Partial<Session> = {}
): Session => ({ date, time, duration: 60, court, amount, status: 'confirmed', ...extra })
type Seed = Omit<Booking, 'sample' | 'guest' | 'refunds' | 'changes'> & Partial<Pick<Booking, 'refunds'>>
const seed = (
  reference: string,
  sport: Sport,
  method: PaymentMethod,
  paidAt: string,
  sessions: Session[],
  extra: Partial<Seed> = {}
): Seed => ({ reference, sport, title: sport, method, paidAt, sessions, ...extra })

// Sample account bookings. The active Arena Pro account also has 4 completed member-rate games this cycle.
export function sampleBookings(kind: MemberKind = 'active'): Booking[] {
  const active = kind === 'active'
  const seeds: Seed[] = [
    seed('D1-1001', 'padel', 'apple', '2026-12-12T16:20:00+03:00', [confirmed('2026-12-19', '19:00', 0, 200)]),
    seed('D1-1002', 'football', 'mada', '2026-12-11T20:05:00+03:00', [
      confirmed('2026-12-20', '21:00', 0, 483, { format: '7-a-side', zone: 'north' }),
    ]),
    seed('D1-1003', 'badminton', 'apple', '2026-12-13T09:40:00+03:00', [confirmed('2026-12-22', '18:00', 1, 120)]),
    seed('D1-0998', 'padel', 'apple', '2026-12-05T18:30:00+03:00', [
      confirmed('2026-12-12', '19:00', 1, active ? 170 : 200, active ? member(200) : {}),
    ]),
    ...(active
      ? [
          seed('D1-0997', 'football', 'mada', '2026-12-06T19:10:00+03:00', [
            confirmed('2026-12-09', '20:00', 0, 238, { format: '5-a-side', zone: 'southeast', ...member(280) }),
          ]),
          seed('D1-0996', 'badminton', 'apple', '2026-12-03T10:15:00+03:00', [
            confirmed('2026-12-05', '18:00', 1, 102, member(120)),
          ]),
          seed('D1-0995', 'padel', 'apple', '2026-12-01T12:45:00+03:00', [
            confirmed('2026-12-02', '19:00', 0, 170, member(200)),
          ]),
        ]
      : []),
    seed(
      'D1-1004',
      'padel',
      'apple',
      '2026-12-03T12:10:00+03:00',
      [confirmed('2026-12-09', '18:00', 0, 200, { status: 'cancelled' })],
      {
        refunds: [
          {
            ref: 'RF-9032',
            kind: 'cancellation',
            amount: 200,
            original: 200,
            percent: 100,
            indices: [0],
            at: '2026-12-08T16:05',
            reason: 'Change of plans',
            status: 'processing',
          },
        ],
      }
    ),
  ]
  return seeds.map(item => ({ sample: true, guest: false, refunds: [], changes: [], ...item }))
}

export const emptyStore = (): Store => ({
  owner: 'guest',
  bookings: [],
  selected: null,
  change: null,
  lastChange: null,
  tab: 'upcoming',
  doc: null,
  membership: null,
  memberLast: null,
  memberDoc: null,
  readNotifications: [],
})
export function restoreStore(): Store {
  const saved = storage.read<Partial<Store> | null>(STORE_KEY, null)
  return saved && Array.isArray(saved.bookings) ? ({ ...emptyStore(), ...saved } as Store) : emptyStore()
}
// Guest contact details stay in memory only, as described in the README.
export const saveStore = (store: Store) =>
  storage.write(STORE_KEY, { ...store, bookings: store.bookings.map(({ contact: _contact, ...rest }) => rest) })
export const clearStore = () => storage.remove(STORE_KEY)

export function nextReference(bookings: Booking[], series: boolean) {
  const used = new Set(
    bookings.filter(item => !(item.sample && item.reference === 'D1-1001')).map(item => item.reference)
  )
  if (series) {
    let n = 1001
    while (used.has('SR-' + n)) n++
    return 'SR-' + n
  }
  if (!used.has('D1-1001')) return 'D1-1001'
  let n = 1005
  while (used.has('D1-' + n)) n++
  return 'D1-' + n
}

export interface CheckoutDraft {
  sport: Sport
  title: string
  sessions: Session[]
  reference?: string
  alternatives?: { time: string; rate: number }[]
}
export interface Receipt {
  reference: string
  method: PaymentMethod
  paidAt: string
  contact?: Booking['contact']
}

// A paid checkout becomes the account's booking. It replaces the sample D1-1001 so courts never double up.
export function addPaidBooking(store: Store, checkout: CheckoutDraft, receipt: Receipt, guest: boolean): Store {
  const booking: Booking = {
    reference: receipt.reference,
    sport: checkout.sport,
    title: checkout.title,
    method: receipt.method,
    paidAt: receipt.paidAt,
    sessions: checkout.sessions.map(session => ({ ...session, status: 'confirmed' })),
    guest,
    contact: receipt.contact || null,
    refunds: [],
    changes: [],
    sample: false,
  }
  const bookings = store.bookings.filter(
    item => item.reference !== booking.reference && !(item.sample && item.reference === 'D1-1001')
  )
  return {
    ...store,
    bookings: [booking, ...bookings],
    doc: { ref: booking.reference, index: 0 },
    selected: { ref: booking.reference, index: 0 },
  }
}

export const activeIndices = (booking: Booking) =>
  booking.sessions.map((session, i) => (session.status === 'cancelled' ? -1 : i)).filter(i => i >= 0)
export const upcomingIndices = (booking: Booking) =>
  activeIndices(booking).filter(i => booking.sessions[i].date >= DEMO_TODAY)
export function category(booking: Booking): Store['tab'] {
  if (!activeIndices(booking).length) return 'cancelled'
  return upcomingIndices(booking).length ? 'upcoming' : 'completed'
}
export const cancellations = (booking: Booking) => booking.refunds.filter(item => item.kind === 'cancellation')
export const sortKey = (session: Pick<Session, 'date' | 'time'>) => session.date + 'T' + session.time
export const totalOf = (sessions: Session[]) => sessions.reduce((sum, item) => sum + item.amount, 0)
// What the customer paid overall: current session prices plus any price-difference refunds already returned.
export const paidTotal = (booking: Booking) =>
  totalOf(booking.sessions) +
  booking.refunds.filter(item => item.kind === 'difference').reduce((sum, item) => sum + item.amount, 0)
export const vatSplit = (total: number) => {
  const cents = Math.round(total * 100)
  const net = Math.round(cents / 1.15)
  return { total: cents / 100, net: net / 100, vat: (cents - net) / 100 }
}

export interface UpcomingEntry {
  booking: Booking
  index: number
  session: Session
}
export function upcomingEntries(bookings: Booking[]): UpcomingEntry[] {
  return bookings
    .flatMap(booking => {
      const next = upcomingIndices(booking).sort((a, b) =>
        sortKey(booking.sessions[a]).localeCompare(sortKey(booking.sessions[b]))
      )[0]
      return next === undefined ? [] : [{ booking, index: next, session: booking.sessions[next] }]
    })
    .sort((a, b) => sortKey(a.session).localeCompare(sortKey(b.session)))
}

export const find = (store: Store, ref: string) => store.bookings.find(item => item.reference === ref) || null

export function nextRefundRef(bookings: Booking[]) {
  const numbers = bookings
    .flatMap(item => item.refunds)
    .map(item => Number(item.ref.slice(3)))
    .filter(Number.isFinite)
  return 'RF-' + (Math.max(9040, ...numbers) + 1)
}

// Is a court or pitch already used by another active booking in this demo account?
export function takenByAnother(
  bookings: Booking[],
  ref: string,
  index: number,
  sport: Sport,
  { date, time, duration, court, zone }: Pick<PendingChange, 'date' | 'time' | 'duration' | 'court' | 'zone'>
) {
  return bookings.some(
    booking =>
      booking.sport === sport &&
      booking.sessions.some((session, i) => {
        if (session.status === 'cancelled' || (booking.reference === ref && i === index) || session.date !== date)
          return false
        if (sport === 'football' ? (session.zone || 'north') !== (zone || 'north') : session.court !== court)
          return false
        return mins(session.time) < mins(time) + duration && mins(time) < mins(session.time) + session.duration
      })
  )
}

export function applyReschedule(
  store: Store,
  change: PendingChange,
  rate: number,
  memberRate: { standard?: number; memberCycle?: string } = {}
): Store {
  const booking = find(store, change.ref)
  if (!booking) return store
  const before = booking.sessions[change.index]
  const at = demoStamp()
  const diff = Math.round((rate - before.amount) * 100) / 100
  const after: Session = {
    ...before,
    date: change.date,
    time: change.time,
    court: change.court,
    duration: change.duration,
    space: undefined,
    amount: rate,
    standard: memberRate.standard,
    memberCycle: memberRate.memberCycle,
  }
  const from = { date: before.date, time: before.time, duration: before.duration, amount: before.amount }
  const to = { date: after.date, time: after.time, duration: after.duration, amount: rate }
  const refund: Refund[] =
    diff < 0
      ? [
          {
            ref: nextRefundRef(store.bookings),
            kind: 'difference',
            amount: -diff,
            original: before.amount,
            percent: 100,
            indices: [change.index],
            at,
            status: 'processing',
          },
        ]
      : []
  const updated: Booking = {
    ...booking,
    sessions: booking.sessions.map((session, i) => (i === change.index ? after : session)),
    changes: [...booking.changes, { index: change.index, at, from, to, diff }],
    refunds: [...booking.refunds, ...refund],
  }
  return {
    ...store,
    change: null,
    bookings: store.bookings.map(item => (item.reference === booking.reference ? updated : item)),
    lastChange: { ref: booking.reference, index: change.index, at, from, to, diff, method: booking.method },
  }
}

export interface CancellationQuote {
  original: number
  refund: number
  fee: number
  full: boolean
  percent: number
}

export function cancellationQuote(booking: Booking, indices: number[], stamp?: string): CancellationQuote {
  const original = indices.reduce((sum, i) => sum + booking.sessions[i].amount, 0)
  const refund = indices.reduce(
    (sum, i) => sum + (booking.sessions[i].amount * refundPercent(booking.sessions[i], stamp)) / 100,
    0
  )
  const fee = original - refund
  return {
    original,
    refund,
    fee,
    full: fee === 0,
    percent: original ? Math.round((refund / original) * 100) : 0,
  }
}

export function proposeReschedule(store: Store, booking: Booking, index: number, horizonDays = 7): PendingChange {
  const current = booking.sessions[index]
  const base: PendingChange = {
    ref: booking.reference,
    index,
    date: current.date,
    time: current.time,
    court: current.court,
    duration: current.duration,
    format: current.format,
    zone: current.zone,
  }
  for (let n = 1; n <= horizonDays; n++) {
    const date = addDays(current.date, n)
    const option = sessionOptions({ ...base, sport: booking.sport, date }).find(item => item.time === current.time)
    if (
      option?.status === 'Available' &&
      !takenByAnother(store.bookings, booking.reference, index, booking.sport, { ...base, date })
    ) {
      return { ...base, date }
    }
  }
  return base
}

export interface SeriesItem {
  id: string
  date: string
  time: string
  court: number
  skipped: boolean
}

export function buildSeries(draft: Pick<Draft, 'date' | 'time' | 'court'>, count: number): SeriesItem[] {
  return Array.from({ length: count }, (_, index) => {
    const date = addDays(draft.date, index * 7)
    return { id: date, date, time: draft.time, court: draft.court, skipped: false }
  })
}

export function seriesAlternatives(draft: Draft, item: SeriesItem, member?: MemberRule): number[] {
  return PADEL_COURTS.map((_, court) => court).filter(
    court =>
      court !== item.court &&
      slots({ ...draft, date: item.date, court }, member).some(
        slot => slot.status === 'Available' && slot.time === item.time
      )
  )
}

export function reviewSeries(draft: Draft, series: SeriesItem[], member?: MemberRule) {
  const reviewed = series.map(item => ({
    ...item,
    slot: slots({ ...draft, date: item.date, court: item.court }, member).find(
      slot => slot.time === item.time && slot.status === 'Available'
    ),
  }))
  const included = reviewed.filter(item => !item.skipped && item.slot)
  const total = included.reduce((sum, item) => sum + item.slot!.rate, 0)
  const { net, vat } = vatSplit(total)
  const unresolved = reviewed.some(item => !item.skipped && !item.slot)
  const checkoutDraft: CheckoutDraft = {
    sport: 'padel',
    title: 'padel',
    sessions: included.map(item => ({
      date: item.date,
      time: item.time,
      duration: draft.duration,
      court: item.court,
      amount: item.slot!.rate,
    })),
  }
  return { reviewed, included, total, net, vat, unresolved, checkoutDraft }
}

export function applyCancellation(store: Store, ref: string, indices: number[], reason: string): Store {
  const booking = find(store, ref)
  if (!booking) return store
  const at = demoStamp()
  const quote = cancellationQuote(booking, indices, at)
  const refund: Refund = {
    ref: nextRefundRef(store.bookings),
    kind: 'cancellation',
    amount: quote.refund,
    original: quote.original,
    percent: quote.percent,
    indices,
    at,
    reason,
    status: quote.refund ? 'processing' : 'none',
  }
  const updated: Booking = {
    ...booking,
    sessions: booking.sessions.map((session, i) =>
      indices.includes(i)
        ? {
            ...session,
            status: 'cancelled',
            creditReturned: Boolean(session.memberCycle) && refundPercent(session, at) === 100,
          }
        : session
    ),
    refunds: [...booking.refunds, refund],
  }
  return {
    ...store,
    bookings: store.bookings.map(item => (item.reference === ref ? updated : item)),
    selected: { ref, index: indices[0] },
  }
}
