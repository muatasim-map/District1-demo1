// District 1 business entities shared by every screen and, later, the React Native app.
import type { FootballFormat, Sport, ZoneId } from './venue'

export type PaymentMethod = 'apple' | 'mada' | 'visa' | 'mastercard' | 'demo-card'
export type SessionStatus = 'confirmed' | 'cancelled'

export interface Session {
  date: string
  time: string
  duration: number
  court: number
  space?: string // Legacy English label kept for older saved sessions; screens use spaceOf().
  amount: number
  status?: SessionStatus
  format?: FootballFormat
  zone?: ZoneId
  standard?: number
  memberCycle?: string
  creditReturned?: boolean
}
export interface Refund {
  ref: string
  kind: 'cancellation' | 'difference'
  amount: number
  original: number
  percent: number
  indices: number[]
  at: string
  reason?: string
  status: 'processing' | 'none'
}
export interface Change {
  index: number
  at: string
  diff: number
  from: { date: string; time: string; duration: number; space?: string; amount: number }
  to: { date: string; time: string; duration: number; space?: string; amount: number }
}
export interface Contact {
  name: string
  phone: string
  email: string
}
export interface Booking {
  reference: string
  sport: Sport
  title: string
  method: PaymentMethod
  paidAt: string
  sessions: Session[]
  refunds: Refund[]
  changes: Change[]
  sample: boolean
  guest: boolean
  contact?: Contact | null
  alternatives?: { time: string; rate: number }[]
}
export interface Cycle {
  id: string
  start: string
  end: string
  credits: number
  price: number
  method: PaymentMethod
  paidAt: string
  invoice: string
  kind: 'purchase' | 'renewal'
}
export interface Membership {
  id: string
  cycles: Cycle[]
}
export interface Selection {
  ref: string
  index: number
  back?: string
}
export interface PendingChange {
  ref: string
  index: number
  date: string
  time: string
  court: number
  duration: number
  format?: FootballFormat
  zone?: ZoneId
}

export interface Store {
  owner: 'guest' | 'member'
  bookings: Booking[]
  selected: Selection | null
  change: PendingChange | null
  lastChange: (Change & { ref: string; method: PaymentMethod }) | null
  tab: 'upcoming' | 'completed' | 'cancelled'
  doc: { ref: string; index: number } | null
  membership: Membership | null
  memberLast: { cycle: string; kind: Cycle['kind']; queued: boolean } | null
  memberDoc?: string | null
  readNotifications: string[]
}

export type MemberKind = 'active' | 'none' | 'expired'
