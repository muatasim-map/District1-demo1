// Arena Pro membership: simulated monthly cycles with 10 member-rate credits.
import { demoParam } from '../platform'
import { DEMO_TODAY, addDays, demoStamp, hoursBefore, sampleBookings, sortKey, takenByAnother } from './bookings'
import type { Booking, Cycle, Membership, MemberKind, PaymentMethod, PendingChange, Session, Store } from './types'
import { sessionOptions } from './venue'

export const PLAN = { price: 230, net: 200, vat: 30, credits: 10, rate: 15 } as const
export const memberPrice = (value: number) => Math.round(value * 0.85 * 100) / 100
const cycle = (
  id: string,
  start: string,
  end: string,
  invoice: string,
  paidAt: string,
  method: PaymentMethod = 'apple',
  kind: Cycle['kind'] = 'purchase'
): Cycle => ({ id, start, end, credits: PLAN.credits, price: PLAN.price, method, paidAt, invoice, kind })

export function startingMembership(kind: MemberKind): Membership | null {
  if (kind === 'none') return null
  if (kind === 'expired')
    return {
      id: 'AP-008492',
      cycles: [cycle('C-2026-11', '2026-11-01', '2026-11-30', 'INV-2026-1101', '2026-11-01T09:00')],
    }
  return {
    id: 'AP-008492',
    cycles: [cycle('C-2026-12', '2026-12-01', '2026-12-31', 'INV-2026-1201', '2026-12-01T09:00')],
  }
}
export const demoMembershipKind = (): MemberKind => {
  const kind = demoParam('demoMembership')
  return kind === 'none' || kind === 'expired' ? kind : 'active'
}
// One calendar month from activation: 1 Jan → 31 Jan, 14 Dec → 13 Jan.
export function cycleEnd(start: string) {
  const [y, m, d] = start.split('-').map(Number)
  return addDays(new Date(Date.UTC(y, m, d, 12)).toISOString().slice(0, 10), -1)
}
export const cycleOn = (membership: Membership | null | undefined, date: string) =>
  membership?.cycles.find(item => item.start <= date && date <= item.end) || null
export const currentCycle = (membership: Membership | null | undefined) => cycleOn(membership, DEMO_TODAY)
export const queuedCycle = (membership: Membership | null | undefined) =>
  membership?.cycles.find(item => item.start > DEMO_TODAY) || null
export const lastCycle = (membership: Membership | null | undefined) =>
  membership?.cycles
    .slice()
    .sort((a, b) => a.end.localeCompare(b.end))
    .at(-1) || null
export type MemberStatus = 'none' | 'active' | 'expired'
export function memberStatus(membership: Membership | null | undefined): MemberStatus {
  if (!membership?.cycles.length) return 'none'
  return currentCycle(membership) || queuedCycle(membership) ? 'active' : 'expired'
}
const usesCredit = (session: Session, cycleId: string) =>
  session.memberCycle === cycleId && !(session.status === 'cancelled' && session.creditReturned)
export function creditUses(bookings: Booking[], cycleId: string) {
  return bookings
    .flatMap(booking => booking.sessions.map((session, index) => ({ booking, session, index })))
    .filter(({ session }) => usesCredit(session, cycleId))
    .sort((a, b) => sortKey(b.session).localeCompare(sortKey(a.session)))
}
export interface Balance {
  used: number
  left: number
  total: number
  saved: number
}
export function cycleBalance(bookings: Booking[], item: Cycle | null): Balance {
  if (!item) return { used: 0, left: 0, total: 0, saved: 0 }
  const uses = creditUses(bookings, item.id)
  const saved =
    Math.round(
      uses.reduce((sum, { session }) => sum + ((session.standard ?? session.amount) - session.amount), 0) * 100
    ) / 100
  return { used: uses.length, left: Math.max(0, item.credits - uses.length), total: item.credits, saved }
}
// Member pricing for a new checkout: 15% off while the cycle covering each date has credits left.
export function applyMemberRates(store: Store, sessions: Session[]): Session[] {
  const membership = store.owner === 'member' ? store.membership : null
  const plain = sessions.map(({ standard: _s, memberCycle: _m, ...session }) => ({ ...session }) as Session)
  if (!membership) return plain
  const left: Record<string, number> = Object.fromEntries(
    membership.cycles.map(item => [item.id, cycleBalance(store.bookings, item).left])
  )
  const order = sessions.map((_, i) => i).sort((a, b) => sortKey(sessions[a]).localeCompare(sortKey(sessions[b])))
  for (const i of order) {
    const covering = cycleOn(membership, plain[i].date)
    if (covering && left[covering.id] > 0) {
      left[covering.id]--
      plain[i] = {
        ...plain[i],
        standard: plain[i].amount,
        amount: memberPrice(plain[i].amount),
        memberCycle: covering.id,
      }
    }
  }
  return plain
}
// Rescheduling keeps a member credit when the new date is covered by a cycle with room.
export function rescheduleRate(store: Store, booking: Booking, index: number, date: string, standard: number) {
  const before = booking.sessions[index]
  const covering = before.memberCycle ? cycleOn(store.membership, date) : null
  const none = { rate: standard, standard: undefined, memberCycle: undefined }
  if (!covering) return none
  const room = covering.id === before.memberCycle || cycleBalance(store.bookings, covering).left > 0
  return room ? { rate: memberPrice(standard), standard, memberCycle: covering.id } : none
}

export function rescheduleOptions(store: Store, booking: Booking, index: number, draft: PendingChange) {
  const current = booking.sessions[index]
  return sessionOptions({ ...draft, sport: booking.sport }).map(raw => {
    const priced = rescheduleRate(store, booking, index, draft.date, raw.rate)
    const isCurrent =
      draft.date === current.date &&
      raw.time === current.time &&
      draft.court === current.court &&
      draft.duration === current.duration
    const taken =
      raw.status === 'Available' &&
      takenByAnother(store.bookings, booking.reference, index, booking.sport, { ...draft, time: raw.time })
    const early = raw.status === 'Available' && hoursBefore({ date: draft.date, time: raw.time }) < 12
    return {
      ...raw,
      rate: priced.rate,
      standard: priced.standard,
      memberCycle: priced.memberCycle,
      current: isCurrent,
      status: (taken ? 'Booked' : early ? 'Too soon' : raw.status) as 'Available' | 'Booked' | 'Too soon' | 'Closed',
    }
  })
}
export function memberSummary(store: Store) {
  const membership = store.owner === 'member' ? store.membership : null
  const current = currentCycle(membership)
  return {
    membership,
    status: memberStatus(membership),
    current,
    queued: queuedCycle(membership),
    last: lastCycle(membership),
    balance: cycleBalance(store.bookings, current),
  }
}
export type MemberSummary = ReturnType<typeof memberSummary>
// Simulated purchase or renewal. Renewing an active plan queues the next month.
export function purchaseMembership(store: Store, method: PaymentMethod): Store {
  const membership = store.membership
  const current = currentCycle(membership)
  const start = memberStatus(membership) === 'active' && current ? addDays(current.end, 1) : DEMO_TODAY
  const kind: Cycle['kind'] = !membership ? 'purchase' : 'renewal'
  const id = 'C-' + start
  const invoice = 'INV-' + start.slice(0, 4) + '-AP' + start.slice(5, 7) + start.slice(8, 10)
  const item = cycle(id, start, cycleEnd(start), invoice, demoStamp(), method, kind)
  const next: Membership = { id: membership?.id || 'AP-008493', cycles: [...(membership?.cycles || []), item] }
  return { ...store, membership: next, memberLast: { cycle: id, kind, queued: start > DEMO_TODAY } }
}

// Signing in as the demo account adds its sample bookings and membership (kind: active, none or expired).
export function withMemberSamples(store: Store, kind: MemberKind = 'active'): Store {
  if (store.owner === 'member') return store
  const own = store.bookings.filter(item => !item.sample)
  const samples = sampleBookings(kind).filter(sample => !own.some(item => item.reference === sample.reference))
  return { ...store, owner: 'member', bookings: [...own, ...samples], membership: startingMembership(kind) }
}
