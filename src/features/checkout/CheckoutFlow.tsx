// Screens 23–28: booking review, guest details, payment method, processing, failed, and expired hold.
import { useEffect, useState } from 'react'
import {
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock3,
  LockKeyhole,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { t, tNodes, ltr } from '../../i18n'
import type { CheckoutDraft, Contact, PaymentMethod, Receipt } from '../../domain'
import { firstName as firstWord, isValidEmail, isValidMobile } from '../../domain/account'
import { hours, maskedPhone, sar, shortDate } from '../../domain/format'
import { methodName, minutes, spaceOf, sportTitle } from '../../ui/labels'
import { Button, PageHeader } from '../../ui/kit'
import {
  ExpiredCourtMark,
  ExpiredEmblem,
  FailedEmblem,
  MemberCardArt,
  ProcessingEmblem,
  SummaryRing,
} from '../../assets/illustrations/checkout'
import {
  BookingCard,
  GeometricBadge,
  MoneyRows,
  PayBar,
  PaymentOptions,
  Pin,
  SessionList,
  totals,
} from './CheckoutParts'
import type { CheckoutBooking } from './index'

export function CheckoutFlow({
  route,
  go,
  booking,
  guest,
  account,
  returnToAvailability,
  onTerms,
  onSignIn,
  onPaid,
  selectPaymentOutcome,
  receipt,
  memberNote,
}: {
  route: string
  go: (name: string, replace?: boolean) => void
  booking: CheckoutBooking
  guest: boolean
  account: Contact
  returnToAvailability: (time?: string) => void
  onTerms: (key: string) => void
  onSignIn: () => void
  onPaid: (receipt: Omit<Receipt, 'reference'> & { method: PaymentMethod; paidAt: string }) => void
  selectPaymentOutcome: () => 'success' | 'failed' | 'expired'
  receipt?: (Partial<Receipt> & { method?: PaymentMethod; paidAt?: string }) | null
  memberNote?: { title: string; detail: string } | null
}) {
  const [contact, setContact] = useState<Contact>({
    name: booking.contact?.name || '',
    phone: booking.contact?.phone || '',
    email: booking.contact?.email || '',
  })
  const [agreed, setAgreed] = useState(Boolean(receipt))
  const [guestSubmitted, setGuestSubmitted] = useState(false)
  const [method, setMethod] = useState<PaymentMethod>(receipt?.method || 'apple')
  const [extra, setExtra] = useState(false)
  const [started, setStarted] = useState(false)
  const [currentResult, setCurrentResult] = useState<'success' | 'failed' | 'expired' | null>(null)
  const [paidAt, setPaidAt] = useState(receipt?.paidAt || '')
  const [holdUntil] = useState(() => Date.now() + 600000)
  const [now, setNow] = useState(Date.now)
  const [paymentOrigin, setPaymentOrigin] = useState('booking-review')

  const beforePay = ['booking-review', 'guest-details', 'payment-method', 'payment-failed'].includes(route)
  const rawContact = guest ? contact : account
  const guestReady = Boolean(contact.name.trim() && isValidMobile(contact.phone) && isValidEmail(contact.email))
  const player = rawContact.name.trim() || t('checkout.guestPlayer')
  const first = booking.sessions[0]
  const series = booking.sessions.length > 1
  const balance = totals(booking.sessions)
  const methodLabel = methodName(method)
  const masked = maskedPhone(rawContact.phone || '')
  const remain = Math.max(0, Math.ceil((holdUntil - now) / 1000))
  const timeLeft = ltr(String(Math.floor(remain / 60)).padStart(2, '0') + ':' + String(remain % 60).padStart(2, '0'))

  const guestErrors = {
    name: !contact.name.trim(),
    phone: !isValidMobile(contact.phone),
    email: !isValidEmail(contact.email),
  }

  useEffect(() => {
    if (!beforePay || paidAt) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [beforePay, paidAt])

  useEffect(() => {
    if (!paidAt && beforePay && remain === 0) go('reservation-expired', true)
  }, [beforePay, paidAt, remain, go])

  const finishPayment = () => {
    if (currentResult === 'failed') {
      go('payment-failed', true)
      return
    }
    if (currentResult === 'expired') {
      go('reservation-expired', true)
      return
    }
    const timestamp = new Date().toISOString()
    setPaidAt(timestamp)
    onPaid({ method, paidAt: timestamp, contact: guest ? contact : null })
    go('booking-confirmed', true)
  }

  useEffect(() => {
    if (route !== 'payment-processing' || !started || paidAt) return
    const timer = setTimeout(finishPayment, 1600)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, started, currentResult, paidAt])

  const begin = () => {
    if (paidAt) {
      go('booking-confirmed', true)
      return
    }
    if (Date.now() >= holdUntil) {
      go('reservation-expired', true)
      return
    }
    setCurrentResult(selectPaymentOutcome())
    setStarted(true)
    go('payment-processing', true)
  }

  const advanceReview = () => {
    if (!agreed) return
    if (guest && !guestReady) {
      go('guest-details')
      return
    }
    setPaymentOrigin('booking-review')
    go('payment-method')
  }

  if (route === 'booking-review') {
    return (
      <section className="checkout-page">
        <PageHeader
          className="checkout-header"
          title={t('checkout.review.title')}
          back={() => returnToAvailability()}
          right={
            <Pin kind="timer">
              <Clock3 size={13} />
              {timeLeft}
            </Pin>
          }
        />
        <div className="checkout-content">
          <BookingCard booking={booking} onEdit={() => returnToAvailability()} />
          <SessionList booking={booking} />
          <div className="checkout-panel player-row">
            <span className="checkout-avatar">
              <UserRound size={19} />
            </span>
            <div>
              <small>{t('checkout.review.player')}</small>
              <strong>{guest && !contact.name ? t('checkout.review.addDetails') : player}</strong>
              {masked && <span>{masked}</span>}
            </div>
            {guest && (
              <button type="button" className="text-link" onClick={() => go('guest-details')}>
                {t('action.edit')}
              </button>
            )}
          </div>
          {!guest && memberNote && (
            <div className="checkout-membership">
              <MemberCardArt />
              <GeometricBadge />
              <div>
                <strong>{memberNote.title}</strong>
                <p>{memberNote.detail}</p>
              </div>
            </div>
          )}
          <section className="checkout-panel">
            <h2>{t('checkout.review.breakdown')}</h2>
            <MoneyRows balance={balance} sessions={booking.sessions} />
          </section>
          <section className="checkout-panel policy-panel">
            <strong>
              <CircleAlert size={16} /> {t('checkout.review.policy')}
            </strong>
            <p className="muted">
              {series
                ? t('checkout.review.policySeries')
                : t('checkout.review.policySingle', { date: shortDate(first.date) })}
            </p>
            <details>
              <summary>
                {t('checkout.review.policyDetails')} <ChevronDown size={15} />
              </summary>
              <p>{t('checkout.review.policyBody')}</p>
            </details>
          </section>
          <div className="checkout-panel checkout-consent">
            <input
              id="booking-consent"
              type="checkbox"
              checked={agreed}
              onChange={event => setAgreed(event.target.checked)}
            />
            <label htmlFor="booking-consent">
              {tNodes('checkout.review.consent', {
                terms: (
                  <button type="button" className="text-link" onClick={() => onTerms('bookingTerms')}>
                    {t('checkout.review.terms')}
                  </button>
                ),
                waiver: (
                  <button type="button" className="text-link" onClick={() => onTerms('waiver')}>
                    {t('checkout.review.waiver')}
                  </button>
                ),
              })}
            </label>
          </div>
        </div>
        <PayBar
          price={balance.total}
          label={guest && !guestReady ? t('checkout.review.toGuest') : t('checkout.review.toPayment')}
          disabled={!agreed}
          onClick={advanceReview}
        />
      </section>
    )
  }

  if (route === 'guest-details') {
    return (
      <section className="checkout-page">
        <PageHeader
          className="checkout-header"
          title={t('checkout.guest.title')}
          subtitle={t('checkout.guest.detail')}
          back={() => go('booking-review')}
          right={
            <button type="button" className="pill checkout-sign-in" onClick={onSignIn}>
              {t('action.signIn')}
            </button>
          }
        />
        <div className="checkout-content">
          <BookingCard booking={booking} guest compact />
          <SessionList booking={booking} />
          <form
            className="checkout-form"
            id="guest-checkout"
            noValidate
            onSubmit={event => {
              event.preventDefault()
              setGuestSubmitted(true)
              if (!guestReady) return
              if (!agreed) {
                go('booking-review')
                return
              }
              setPaymentOrigin('guest-details')
              go('payment-method')
            }}
          >
            <label htmlFor="guest-name">{t('checkout.guest.name')}</label>
            <input
              required
              id="guest-name"
              autoComplete="name"
              value={contact.name}
              onChange={event => setContact({ ...contact, name: event.target.value })}
              placeholder={t('checkout.guest.namePlaceholder')}
              maxLength={80}
              aria-invalid={guestSubmitted && guestErrors.name}
              aria-describedby={guestSubmitted && guestErrors.name ? 'guest-name-error' : undefined}
            />
            {guestSubmitted && guestErrors.name && (
              <p id="guest-name-error" className="error" role="alert">
                {t('checkout.guest.nameError')}
              </p>
            )}
            <label htmlFor="guest-mobile">{t('checkout.guest.mobile')}</label>
            <div className="phone-field" dir="ltr">
              <span>+966</span>
              <input
                required
                id="guest-mobile"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                pattern="5[0-9]{8}"
                title={t('checkout.guest.mobileHint')}
                value={contact.phone}
                onChange={event => setContact({ ...contact, phone: event.target.value.replace(/\D/g, '').slice(0, 9) })}
                placeholder="5X XXX XXXX"
                aria-invalid={guestSubmitted && guestErrors.phone}
                aria-describedby={guestSubmitted && guestErrors.phone ? 'guest-phone-error' : undefined}
              />
            </div>
            {guestSubmitted && guestErrors.phone && (
              <p id="guest-phone-error" className="error" role="alert">
                {t('checkout.guest.mobileError')}
              </p>
            )}
            <p className="helper muted">{t('checkout.guest.mobileHelp')}</p>
            <label htmlFor="guest-email">{t('checkout.guest.email')}</label>
            <input
              required
              id="guest-email"
              type="email"
              dir="ltr"
              autoComplete="email"
              value={contact.email}
              onChange={event => setContact({ ...contact, email: event.target.value })}
              placeholder="name@example.com"
              aria-invalid={guestSubmitted && guestErrors.email}
              aria-describedby={guestSubmitted && guestErrors.email ? 'guest-email-error' : undefined}
            />
            {guestSubmitted && guestErrors.email && (
              <p id="guest-email-error" className="error" role="alert">
                {t('checkout.guest.emailError')}
              </p>
            )}
            <p className="helper muted">{t('checkout.guest.emailHelp')}</p>
          </form>
          <button type="button" className="checkout-membership guest-member-callout" onClick={onSignIn}>
            <GeometricBadge />
            <span>
              <strong>{t('checkout.guest.member')}</strong>
              <span>{t('checkout.guest.memberDetail')}</span>
            </span>
            <ChevronRight size={16} />
          </button>
          <section className="checkout-panel">
            <MoneyRows balance={balance} sessions={booking.sessions} />
          </section>
          <p className="helper muted">
            {tNodes('checkout.guest.privacy', {
              notice: (
                <button type="button" className="text-link" onClick={() => onTerms('privacy')}>
                  {t('checkout.guest.notice')}
                </button>
              ),
            })}
          </p>
        </div>
        <PayBar price={balance.total} label={t('checkout.guest.submit')} type="submit" form="guest-checkout" />
      </section>
    )
  }

  if (route === 'payment-method' && !paidAt && (!agreed || (guest && !guestReady))) {
    return (
      <section className="checkout-page">
        <PageHeader className="checkout-header" title={t('checkout.pay.title')} back={() => go('booking-review')} />
        <div className="checkout-content">
          <BookingCard booking={booking} guest={guest} compact />
          <p className="muted">{t('checkout.pay.guard')}</p>
          <Button onClick={() => go('booking-review')}>{t('checkout.pay.backToReview')}</Button>
        </div>
      </section>
    )
  }

  if (route === 'payment-method') {
    return (
      <section className="checkout-page">
        <PageHeader
          className="checkout-header"
          title={t('checkout.pay.title')}
          back={() => go(paymentOrigin)}
          right={
            <Pin>
              <LockKeyhole size={13} /> {t('checkout.pay.demo')}
            </Pin>
          }
        />
        <div className="checkout-content">
          <section className="checkout-panel payment-overview">
            <SummaryRing />
            <div>
              <div>
                <strong>
                  {sportTitle(booking.sport)} · {spaceOf(first, booking.sport)}
                </strong>
                <p className="muted">
                  {series
                    ? t('checkout.pay.sessions', { count: booking.sessions.length })
                    : shortDate(first.date) + ' · ' + hours(first)}
                </p>
              </div>
              <span>
                <strong>{sar(balance.total)}</strong>
                <small>{t('unit.vatIncluded')}</small>
              </span>
            </div>
            <details>
              <summary>
                {t('checkout.pay.breakdown')} <ChevronDown size={15} />
              </summary>
              <SessionList booking={booking} />
              <MoneyRows balance={balance} sessions={booking.sessions} />
            </details>
          </section>
          <PaymentOptions method={method} setMethod={setMethod} extra={extra} setExtra={setExtra} />
          <p className="helper payment-hint">
            <ShieldCheck size={17} /> {t('demo.simulated')}
          </p>
        </div>
        <PayBar
          label={t('checkout.pay.button', { amount: sar(balance.total) })}
          apple={method === 'apple'}
          standalone
          disabled={!agreed || (guest && !guestReady)}
          onClick={begin}
        />
      </section>
    )
  }

  if (route === 'payment-processing') {
    return (
      <section className="checkout-page state-page">
        <span className="ambient-glow" aria-hidden="true" />
        <PageHeader
          className="checkout-header"
          title={
            <>
              <i className="brand-dot" aria-hidden="true" />
              {t('app.name')}
            </>
          }
          right={
            <Pin>
              <LockKeyhole size={13} /> {t('checkout.processing.badge')}
            </Pin>
          }
        />
        <div className="checkout-content">
          <div className="checkout-state">
            <div className="svg-emblem processing" aria-hidden="true">
              <ProcessingEmblem />
              <GeometricBadge />
            </div>
            <h2>{t('checkout.processing.title')}</h2>
            <p className="muted">
              {t('checkout.processing.detail', {
                amount: sar(balance.total),
                method: methodLabel,
                name: firstWord(player),
              })}
            </p>
          </div>
          <section className="checkout-panel processing-steps">
            <div className="done">
              <i>
                <Check size={13} />
              </i>{' '}
              {t('checkout.processing.authorized')} <b>{t('checkout.processing.done')}</b>
            </div>
            <div className="active">
              <i>
                <span />
              </i>{' '}
              {series ? t('checkout.processing.allocations') : t('checkout.processing.allocation')}{' '}
              <b>{t('checkout.processing.active')}</b>
            </div>
            <div className="next">
              <i>
                <span />
              </i>{' '}
              {t('checkout.processing.issuing')} <b>{t('checkout.processing.next')}</b>
            </div>
          </section>
          <section className="checkout-panel payment-context">
            <span>
              {t('checkout.processing.facility')} <b>{sportTitle(booking.sport)}</b>
            </span>
            <span>
              {series ? t('checkout.processing.series') : t('checkout.processing.session')}{' '}
              <b>
                {series
                  ? t('checkout.pay.sessions', { count: booking.sessions.length })
                  : `${shortDate(first.date)} · ${hours(first)}`}
              </b>
            </span>
            <span>
              {t('checkout.processing.method')} <b>{methodLabel}</b>
            </span>
            <span>
              {t('checkout.processing.total')} <b>{sar(balance.total)}</b>
            </span>
            <SessionList booking={booking} />
          </section>
          <Button secondary onClick={() => (started ? finishPayment() : go('payment-method'))}>
            {started ? t('checkout.processing.refresh') : t('checkout.processing.back')}
          </Button>
        </div>
        <p className="processing-note">{t('checkout.processing.keepOpen')}</p>
      </section>
    )
  }

  if (route === 'payment-failed') {
    return (
      <section className="checkout-page state-page">
        <PageHeader
          className="checkout-header"
          title={t('checkout.pay.title')}
          back={() => go('payment-method', true)}
          right={
            <Pin>
              <Clock3 size={13} />
              {timeLeft}
            </Pin>
          }
        />
        <div className="checkout-content">
          <div className="checkout-state">
            <div className="svg-emblem failed" aria-hidden="true">
              <FailedEmblem />
              <b>!</b>
            </div>
            <h2>{t('checkout.failed.title')}</h2>
            <p className="muted">{t('checkout.failed.detail')}</p>
          </div>
          <BookingCard booking={booking} compact />
          <section className="checkout-panel payment-context">
            <span>
              {t('checkout.failed.method')} <b>{methodLabel}</b>
            </span>
            <span>
              {t('checkout.failed.hold')} <b>{t('checkout.failed.holdValue', { time: timeLeft })}</b>
            </span>
            <span>
              {t('checkout.failed.total')} <b>{sar(balance.total)}</b>
            </span>
          </section>
        </div>
        <div className="checkout-bottom-stack">
          <Button onClick={begin}>{t('checkout.failed.retry')}</Button>
          <Button secondary onClick={() => go('payment-method', true)}>
            {t('checkout.failed.change')}
          </Button>
        </div>
      </section>
    )
  }

  if (route === 'reservation-expired') {
    return (
      <section className="checkout-page state-page">
        <PageHeader
          className="checkout-header"
          title={t('checkout.expired.header')}
          back={() => returnToAvailability()}
        />
        <div className="checkout-content">
          <div className="checkout-state">
            <div className="svg-emblem expired" aria-hidden="true">
              <ExpiredEmblem />
              <Clock3 size={28} />
            </div>
            <h2>{t('checkout.expired.title')}</h2>
            <p className="muted">{t('checkout.expired.detail')}</p>
          </div>
          <section className="checkout-panel previous-selection">
            <ExpiredCourtMark />
            <div className="checkout-row-title">
              <h2>{t('checkout.expired.previous')}</h2>
              <Pin kind="caution">{t('checkout.expired.badge')}</Pin>
            </div>
            <p>
              {sportTitle(booking.sport)} · {spaceOf(first, booking.sport)}
            </p>
            <p className="muted struck">
              {shortDate(first.date)} · {hours(first)}
            </p>
            <SessionList booking={booking} />
          </section>
          {Boolean(
            (booking as Partial<CheckoutDraft> & { alternatives?: { time: string; rate: number }[] }).alternatives
              ?.length
          ) && (
            <section>
              <h2>{t('checkout.expired.tonight', { space: spaceOf(first, booking.sport) })}</h2>
              <div className="payment-options">
                {booking.alternatives!.map(slot => (
                  <button
                    type="button"
                    key={slot.time}
                    aria-label={t('checkout.expired.option', {
                      range: hours({ ...first, time: slot.time }),
                      minutes: minutes(first.duration),
                      price: sar(slot.rate),
                    })}
                    onClick={() => returnToAvailability(slot.time)}
                  >
                    <span>
                      <strong>{hours({ ...first, time: slot.time })}</strong>
                      <small>{minutes(first.duration)}</small>
                    </span>
                    <b>{sar(slot.rate)}</b>
                    <ChevronRight size={15} />
                  </button>
                ))}
              </div>
            </section>
          )}
          <p className="helper payment-hint">
            <ShieldCheck size={17} /> {t('demo.noFunds')}
          </p>
        </div>
        <PayBar label={t('checkout.expired.back')} standalone onClick={() => returnToAvailability()} />
      </section>
    )
  }

  return null
}
