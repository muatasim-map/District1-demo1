// Payments & Invoices ledger derived from bookings, refunds and membership cycles.
// All payments are simulated; refunds stay in Processing in this demo.
import { paidTotal, vatSplit } from './bookings'
import type { Booking, Cycle, PaymentMethod, Store } from './types'
import type { Sport } from './venue'

export const invoiceIdFor = (reference: string) =>
  'INV-2026-' + (reference.startsWith('D1-') ? reference.slice(3) : reference.replace('-', ''))

export interface Transaction {
  id: string
  kind: 'payment' | 'refund'
  source: 'booking' | 'membership'
  ref: string
  document: string
  date: string
  at: string
  amount: number
  net: number
  vat: number
  method: PaymentMethod
  status: 'paid' | 'processing'
  sport?: Sport
  booking?: Booking
  cycle?: Cycle
  refundKind?: 'cancellation' | 'difference'
}

export function transactionsFor(store: Store): Transaction[] {
  const list: Transaction[] = []
  for (const booking of store.bookings) {
    const total = paidTotal(booking)
    const { net, vat } = vatSplit(total)
    const at = booking.paidAt.slice(0, 16)
    list.push({
      id: booking.reference + ':pay',
      kind: 'payment',
      source: 'booking',
      ref: booking.reference,
      document: invoiceIdFor(booking.reference),
      date: at.slice(0, 10),
      at,
      amount: total,
      net,
      vat,
      method: booking.method,
      status: 'paid',
      sport: booking.sport,
      booking,
    })
    for (const refund of booking.refunds) {
      if (!refund.amount) continue
      const split = vatSplit(refund.amount)
      list.push({
        id: refund.ref,
        kind: 'refund',
        source: 'booking',
        ref: booking.reference,
        document: refund.ref,
        date: refund.at.slice(0, 10),
        at: refund.at.slice(0, 16),
        amount: refund.amount,
        net: split.net,
        vat: split.vat,
        method: booking.method,
        status: 'processing',
        sport: booking.sport,
        booking,
        refundKind: refund.kind,
      })
    }
  }
  if (store.owner === 'member')
    for (const cycle of store.membership?.cycles || []) {
      const split = vatSplit(cycle.price)
      list.push({
        id: cycle.id,
        kind: 'payment',
        source: 'membership',
        ref: store.membership!.id,
        document: cycle.invoice,
        date: cycle.paidAt.slice(0, 10),
        at: cycle.paidAt.slice(0, 16),
        amount: cycle.price,
        net: split.net,
        vat: split.vat,
        method: cycle.method,
        status: 'paid',
        cycle,
      })
    }
  return list.sort((a, b) => b.at.localeCompare(a.at) || a.id.localeCompare(b.id))
}

export const monthsOf = (items: Transaction[]) => [...new Set(items.map(item => item.date.slice(0, 7)))]
