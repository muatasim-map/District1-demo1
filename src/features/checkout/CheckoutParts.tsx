// Shared checkout UI cards, pricing breakdown, payment selector, and confirmation ticket.
import type { ReactNode } from 'react'
import { ArrowRight, ChevronRight, Pencil, Plus } from 'lucide-react'
import { t, ltr } from '../../i18n'
import { PHOTOS } from '../../domain/venue'
import { totalOf, vatSplit } from '../../domain/bookings'
import type { Booking, CheckoutDraft, PaymentMethod, Session } from '../../domain'
import { hours, sar, shortDate } from '../../domain/format'
import { methodName, minutes, spaceOf, sportTitle } from '../../ui/labels'
import { StickyBar } from '../../ui/kit'
import {
  AppleLogo,
  ApplePayMark,
  GuestRing,
  MastercardMark,
  Perforation,
  PhotoTick,
  TicketHeaderArt,
} from '../../assets/illustrations/checkout'

const methods: { id: PaymentMethod; logo: string }[] = [
  { id: 'apple', logo: 'Pay' },
  { id: 'mada', logo: 'mada' },
  { id: 'visa', logo: 'VISA' },
  { id: 'mastercard', logo: '' },
]

export function totals(sessions: Session[]) {
  return vatSplit(totalOf(sessions))
}

export function Pin({ children, kind = '' }: { children: ReactNode; kind?: string }) {
  return <span className={'checkout-pin ' + kind}>{children}</span>
}

export function PayBar({
  price,
  label,
  onClick,
  disabled,
  apple = false,
  standalone = false,
  type = 'button',
  form,
}: {
  price?: number
  label: string
  onClick?: () => void
  disabled?: boolean
  apple?: boolean
  standalone?: boolean
  type?: 'button' | 'submit'
  form?: string
}) {
  return (
    <StickyBar
      className="checkout-bar"
      summary={
        !standalone && price !== undefined ? (
          <div>
            <strong>{sar(price)}</strong>
            <small>{t('unit.vatIncluded')}</small>
          </div>
        ) : undefined
      }
    >
      <button
        type={type}
        form={form}
        className={`button ${apple ? 'pay-apple' : 'primary'}`}
        onClick={onClick}
        disabled={disabled}
      >
        {apple && <AppleLogo />}
        {label}
        {!apple && <ArrowRight size={16} />}
      </button>
    </StickyBar>
  )
}

export function GeometricBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span className={compact ? 'd1-tile compact' : 'd1-tile'} aria-hidden="true">
      D1
    </span>
  )
}

export function MoneyRows({
  balance,
  sessions = [],
}: {
  balance: { total: number; net: number; vat: number }
  sessions?: Session[]
}) {
  const standard = sessions.reduce((sum, item) => sum + (item.standard ?? item.amount), 0)
  const discount = Math.round((standard - balance.total) * 100) / 100
  return (
    <dl className="checkout-money">
      {discount > 0 && (
        <>
          <div>
            <dt>{t('checkout.money.standard')}</dt>
            <dd>{sar(standard, true)}</dd>
          </div>
          <div className="member-discount">
            <dt>{t('checkout.money.member')}</dt>
            <dd>−{sar(discount, true)}</dd>
          </div>
        </>
      )}
      <div>
        <dt>{t('checkout.money.net')}</dt>
        <dd>{sar(balance.net, true)}</dd>
      </div>
      <div>
        <dt>{t('checkout.money.vat')}</dt>
        <dd>{sar(balance.vat, true)}</dd>
      </div>
      <div className="checkout-total">
        <dt>{t('checkout.money.total')}</dt>
        <dd>{sar(balance.total)}</dd>
      </div>
    </dl>
  )
}

export function SessionList({ booking }: { booking: Pick<CheckoutDraft, 'sport' | 'sessions'> }) {
  if (booking.sessions.length <= 1) return null
  return (
    <ul className="checkout-sessions">
      {booking.sessions.map(session => (
        <li key={session.date + session.time}>
          <span>
            {shortDate(session.date)} · {hours(session)} · {spaceOf(session, booking.sport)}
          </span>
          <b>{sar(session.amount)}</b>
        </li>
      ))}
    </ul>
  )
}

export function BookingCard({
  booking,
  onEdit,
  guest = false,
  compact = false,
}: {
  booking: Pick<CheckoutDraft, 'sport' | 'sessions'>
  onEdit?: () => void
  guest?: boolean
  compact?: boolean
}) {
  const [first] = booking.sessions
  return (
    <article className={'checkout-reservation ' + (compact ? 'no-photo' : '')}>
      {compact ? (
        <>
          <span className="d1-watermark" aria-hidden="true">
            D1
          </span>
          <GuestRing />
        </>
      ) : (
        <div className="reservation-photo">
          <img src={PHOTOS[booking.sport]} alt="" />
          <PhotoTick />
        </div>
      )}
      <div>
        <div className="reservation-top">
          <p className="eyebrow">{t('app.place')}</p>
          {onEdit && (
            <button type="button" onClick={onEdit} className="edit-pill">
              <Pencil size={12} aria-hidden="true" />
              {t('action.edit')}
            </button>
          )}
          {guest && <Pin>{t('checkout.card.guestRate')}</Pin>}
        </div>
        <h2>{sportTitle(booking.sport)}</h2>
        <strong>{spaceOf(first, booking.sport)}</strong>
        <div className="reservation-descriptor">
          <span>
            {booking.sessions.length > 1
              ? t('checkout.card.weekly', { count: booking.sessions.length })
              : shortDate(first.date)}
            <b>{hours(first)}</b>
          </span>
          <span>
            {t('checkout.card.duration')}
            <b>{minutes(first.duration)}</b>
          </span>
        </div>
      </div>
    </article>
  )
}

export function PaymentOptions({
  method,
  setMethod,
  extra,
  setExtra,
}: {
  method: PaymentMethod
  setMethod: (m: PaymentMethod) => void
  extra: boolean
  setExtra: (v: boolean) => void
}) {
  const options = extra ? [...methods, { id: 'demo-card' as const, logo: 'CARD' }] : methods
  return (
    <section>
      <h2>{t('checkout.pay.select')}</h2>
      <div className="payment-options" role="radiogroup" aria-label={t('checkout.pay.selectLabel')}>
        {options.map(item => (
          <button
            type="button"
            key={item.id}
            role="radio"
            aria-checked={method === item.id}
            onClick={() => setMethod(item.id)}
          >
            <span className={`method-logo logo-${item.id}`} dir="ltr">
              {item.id === 'apple' ? (
                <ApplePayMark />
              ) : item.id === 'mastercard' ? (
                <MastercardMark />
              ) : item.id === 'mada' ? (
                methodName('mada')
              ) : (
                item.logo
              )}
            </span>
            <span>
              <strong>{methodName(item.id)}</strong>
              <small dir="auto">{t('checkout.methodDetail.' + item.id)}</small>
            </span>
            <i aria-hidden="true" />
          </button>
        ))}
        {!extra && (
          <button
            type="button"
            className="add-method"
            onClick={() => {
              setExtra(true)
              setMethod('demo-card')
            }}
          >
            <span className="method-logo add-logo">
              <Plus size={17} />
            </span>
            <span>
              <strong>{t('checkout.pay.add')}</strong>
              <small>{t('checkout.pay.addDetail')}</small>
            </span>
            <ChevronRight size={16} />
          </button>
        )}
      </div>
    </section>
  )
}

export function StatusEmblem({ kind = 'good', children }: { kind?: string; children: ReactNode }) {
  return (
    <div className={'checkout-emblem ' + kind} aria-hidden="true">
      <span>{children}</span>
    </div>
  )
}

export function Ticket({
  booking,
  reference,
  first,
  method,
  paid,
}: {
  booking: Pick<Booking, 'sport' | 'sessions'>
  reference: string
  first: Session
  method: string
  paid: number
}) {
  return (
    <article className="checkout-ticket">
      <header>
        <TicketHeaderArt sport={booking.sport} />
        <span className="d1-watermark" aria-hidden="true">
          D1
        </span>
        <GeometricBadge compact />
        <div>
          <strong>{t('app.name')}</strong>
          <small>{t('checkout.confirmed.ticketSub')}</small>
        </div>
        <div className="ticket-ref">
          <small>{t('checkout.confirmed.ref')}</small>
          <strong>{ltr(reference)}</strong>
        </div>
      </header>
      <Perforation />
      <div className="ticket-body">
        <div className="ticket-top">
          <div>
            <h2>{sportTitle(booking.sport)}</h2>
            <p className="muted">{spaceOf(first, booking.sport)}</p>
          </div>
          <Pin kind="success">{t('status.confirmed')}</Pin>
        </div>
        <div className="ticket-meta">
          <span>
            {t('checkout.confirmed.date')}
            <b>
              {booking.sessions.length > 1
                ? t('checkout.confirmed.fromDate', { count: booking.sessions.length, date: shortDate(first.date) })
                : shortDate(first.date)}
            </b>
          </span>
          <span>
            {t('checkout.confirmed.time')}
            <b>{hours(first)}</b>
          </span>
        </div>
        <SessionList booking={booking} />
        <div className="ticket-paid">
          <span>{t('checkout.confirmed.paidVia', { method })}</span>
          <strong>{t('checkout.confirmed.paid', { amount: sar(paid) })}</strong>
        </div>
      </div>
    </article>
  )
}
