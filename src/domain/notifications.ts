// Notification centre feed derived from the booking store, so every message matches
// My Games, refunds and membership. Simulated: nothing is pushed or sent.
import { DEMO_TODAY, addDays, paidTotal } from './bookings'
import type { Booking, PaymentMethod, Store } from './types'
import type { Sport } from './venue'

export type NoticeCategory = 'bookings' | 'payments' | 'membership'
export type NoticeType =
  'booked' | 'paid' | 'rescheduled' | 'cancelled' | 'refund' | 'memberActivated' | 'memberRenewed' | 'memberQueued'
export interface NoticeTarget {
  route: string
  ref?: string
  index?: number
  cycle?: string
}
export interface Notice {
  id: string
  type: NoticeType
  category: NoticeCategory
  at: string
  ref?: string
  sport?: Sport
  booking?: Booking
  index?: number
  date?: string
  time?: string
  duration?: number
  amount?: number
  method?: PaymentMethod
  start?: string
  end?: string
  target: NoticeTarget
}

const stamp = (value: string) => value.slice(0, 16)

export function notificationsFor(store: Store): Notice[] {
  const list: Notice[] = []
  for (const booking of store.bookings) {
    const ref = booking.reference
    const first = booking.sessions[0]
    const base = { ref, sport: booking.sport, booking }
    if (booking.paidAt) {
      list.push({
        ...base,
        id: ref + ':booked',
        type: 'booked',
        category: 'bookings',
        at: stamp(booking.paidAt),
        index: 0,
        date: first.date,
        time: first.time,
        duration: first.duration,
        target: { route: 'booking-details', ref, index: 0 },
      })
      list.push({
        ...base,
        id: ref + ':paid',
        type: 'paid',
        category: 'payments',
        at: stamp(booking.paidAt),
        amount: paidTotal(booking),
        method: booking.method,
        target: { route: 'payments' },
      })
    }
    booking.changes.forEach((change, n) =>
      list.push({
        ...base,
        id: `${ref}:changed:${n}`,
        type: 'rescheduled',
        category: 'bookings',
        at: stamp(change.at),
        index: change.index,
        date: change.to.date,
        time: change.to.time,
        duration: change.to.duration,
        target: { route: 'booking-details', ref, index: change.index },
      })
    )
    for (const refund of booking.refunds) {
      const index = refund.indices[0]
      if (refund.kind === 'cancellation')
        list.push({
          ...base,
          id: `${ref}:cancelled:${refund.ref}`,
          type: 'cancelled',
          category: 'bookings',
          at: stamp(refund.at),
          index,
          date: booking.sessions[index]?.date,
          amount: refund.amount,
          target: { route: 'booking-cancelled', ref, index },
        })
      if (refund.amount > 0)
        list.push({
          ...base,
          id: `${ref}:refund:${refund.ref}`,
          type: 'refund',
          category: 'payments',
          at: stamp(refund.at),
          amount: refund.amount,
          method: booking.method,
          target: { route: 'payments' },
        })
    }
  }
  if (store.owner === 'member')
    for (const item of store.membership?.cycles || []) {
      const type: NoticeType =
        item.start > DEMO_TODAY ? 'memberQueued' : item.kind === 'renewal' ? 'memberRenewed' : 'memberActivated'
      list.push({
        id: 'member:' + item.id,
        type,
        category: 'membership',
        at: stamp(item.paidAt),
        start: item.start,
        end: item.end,
        amount: item.price,
        method: item.method,
        target: { route: 'membership' },
      })
    }
  return list.sort((a, b) => b.at.localeCompare(a.at) || a.id.localeCompare(b.id))
}

// Unread: not opened or marked read, and from the last three days of the demo calendar.
export const isUnread = (notice: Notice, store: Store) =>
  !store.readNotifications.includes(notice.id) && notice.at.slice(0, 10) >= addDays(DEMO_TODAY, -3)
export const unreadCount = (store: Store) => notificationsFor(store).filter(item => isUnread(item, store)).length

export type NoticeGroup = { key: 'today' | 'yesterday' | 'day' | 'earlier'; date?: string; items: Notice[] }
export function groupNotices(items: Notice[]): NoticeGroup[] {
  const groups: NoticeGroup[] = []
  for (const item of items) {
    const day = item.at.slice(0, 10)
    const key: NoticeGroup['key'] =
      day === DEMO_TODAY
        ? 'today'
        : day === addDays(DEMO_TODAY, -1)
          ? 'yesterday'
          : day >= addDays(DEMO_TODAY, -6)
            ? 'day'
            : 'earlier'
    const last = groups.at(-1)
    if (last && last.key === key && (key !== 'day' || last.date === day)) last.items.push(item)
    else groups.push({ key, date: key === 'day' ? day : undefined, items: [item] })
  }
  return groups
}
