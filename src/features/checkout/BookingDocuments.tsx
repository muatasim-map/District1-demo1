// Screens 29–31: booking confirmed, digital QR entry pass, sample tax invoice, and voided pass view.
import { useState } from 'react'
import { ArrowLeft, CalendarDays, CircleCheck, Download, MapPin, ReceiptText, ScanLine, Share2, X } from 'lucide-react'
import { getLang, t, ltr } from '../../i18n'
import { backTarget } from '../../navigation/routes'
import type { Contact, PaymentMethod, Receipt } from '../../domain'
import { firstName as firstWord } from '../../domain/account'
import { compactYear, hm, hours, longDate, maskedPhone, mins, sar, shortDate } from '../../domain/format'
import { invoiceIdFor } from '../../domain/transactions'
import { mapsUrl, openExternal } from '../../platform'
import {
  downloadCalendar,
  englishDay,
  englishHours,
  englishSar,
  englishSpace,
  shareBooking,
} from '../../platform/bookingShare'
import { downloadInvoicePdf, shareInvoicePdf } from '../../platform/invoicePdf'
import type { InvoicePdfSpec } from '../../platform/invoicePdf'
import { gateOf, methodName, spaceOf, sportTitle } from '../../ui/labels'
import { Button, PageHeader } from '../../ui/kit'
import { InvoicePaper } from '../../ui/InvoicePaper'
import { QR } from '../../ui/QR'
import { ConfirmedEmblem, InvoiceRings, PassBandArt, Perforation } from '../../assets/illustrations/checkout'
import { GeometricBadge, MoneyRows, Pin, SessionList, StatusEmblem, Ticket, totals } from './CheckoutParts'
import type { CheckoutBooking } from './index'

export function BookingDocuments({
  route,
  go,
  booking,
  guest,
  account,
  passStart = 0,
  onBookingStatus,
  onMyGames,
  receipt,
}: {
  route: string
  go: (name: string, replace?: boolean) => void
  booking: CheckoutBooking
  guest: boolean
  account: Contact
  passStart?: number
  onBookingStatus?: (ref: string) => void
  onMyGames: () => void
  receipt?: (Partial<Receipt> & { method?: PaymentMethod; paidAt?: string }) | null
}) {
  const activePasses = booking.sessions
    .map((item, i) => ({ item, i }))
    .filter(({ item }) => item.status !== 'cancelled')
  const [passIndex, setPassIndex] = useState(
    booking.sessions[passStart]?.status !== 'cancelled' ? passStart : activePasses[0]?.i || 0
  )
  const [notice, setNotice] = useState('')
  const [returnPage, setReturnPage] = useState('booking-confirmed')

  const rawContact = guest ? booking.contact || account : account
  const player = rawContact.name.trim() || t('checkout.guestPlayer')
  const firstName = firstWord(player)
  const first = booking.sessions[0]
  const series = booking.sessions.length > 1
  const session = booking.sessions[passIndex] || first
  const balance = totals(booking.sessions)
  const reference = booking.reference || (series ? 'SR-1001' : 'D1-1001')
  const method: PaymentMethod = receipt?.method || booking.method || 'apple'
  const methodLabel = methodName(method)
  const invoiceId = invoiceIdFor(reference)
  const voided = activePasses.length === 0
  const refunds = booking.refunds || []
  const changes = booking.changes || []
  const gate = gateOf(booking.sport)
  const masked = maskedPhone(rawContact.phone || '')
  const paidAt = receipt?.paidAt || booking.paidAt || ''

  const documentBack = () => go(backTarget(route, returnPage))

  const openDocument = (destination: string) => {
    setReturnPage(route)
    go(destination)
  }

  const share = async (title: string) => {
    const message = await shareBooking(
      title,
      { reference, sport: booking.sport, sessions: booking.sessions },
      activePasses.map(({ item }) => item)
    )
    if (message) setNotice(message)
  }

  const addCalendar = () =>
    downloadCalendar([{ reference, sport: booking.sport, sessions: activePasses.map(({ item }) => item) }], reference)

  const pdfSpec: InvoicePdfSpec = {
    invoiceId,
    headerMeta: `${invoiceId}  /  ${reference}`,
    customerName: player,
    lines: booking.sessions.map(
      item =>
        `${englishDay(item.date)}  ${englishHours(item)}  |  ${englishSpace(item, booking.sport)}  |  ${englishSar(item.amount, true)}`
    ),
    totals: balance,
    method,
    qrData: 'DISTRICT1 DEMO INVOICE ' + invoiceId + ' ' + englishSar(balance.total, true),
    qrFootnote: 'Demo billing QR. Not valid for gate entry.',
  }

  const downloadInvoice = async () => {
    if (!(await downloadInvoicePdf(pdfSpec))) setNotice(t('checkout.invoice.pdfError'))
  }

  const shareInvoice = async () => {
    const outcome = await shareInvoicePdf(pdfSpec)
    if (outcome === 'downloaded') setNotice(t('checkout.invoice.downloaded'))
    else if (outcome === 'error') setNotice(t('checkout.invoice.shareError'))
  }

  const showNotice = notice && (
    <p className="checkout-notice" role="status">
      {notice}
    </p>
  )

  if (!paidAt) {
    return (
      <section className="checkout-page">
        <PageHeader className="checkout-header" title={t('checkout.void.status')} back={() => go('booking-review')} />
        <div className="checkout-content">
          <p className="muted">{t('checkout.paidOnly')}</p>
          <Button onClick={() => go('booking-review')}>{t('checkout.pay.backToReview')}</Button>
        </div>
      </section>
    )
  }

  if (voided && (route === 'booking-confirmed' || route === 'entry-pass')) {
    return (
      <section className="checkout-page">
        <PageHeader
          className="checkout-header"
          title={route === 'entry-pass' ? t('checkout.void.pass') : t('checkout.void.status')}
          close={route === 'entry-pass'}
          backLabel={route === 'entry-pass' ? t('checkout.pass.close') : t('action.back')}
          back={documentBack}
        />
        <div className="checkout-content">
          <div className="checkout-state">
            <StatusEmblem kind="error">
              <X size={28} />
            </StatusEmblem>
            <p className="eyebrow">{t('checkout.void.eyebrow')}</p>
            <h2>{t('checkout.void.title')}</h2>
            <p className="muted">
              {t('checkout.void.detail', { title: sportTitle(booking.sport), ref: ltr(reference) })}
            </p>
          </div>
          <section className="checkout-panel payment-context">
            <span>
              {t('checkout.void.bookingStatus')} <b>{t('status.cancelled')}</b>
            </span>
            <span>
              {t('checkout.void.refundStatus')}{' '}
              <b>
                {refunds.some(item => item.status === 'processing')
                  ? t('checkout.void.processing')
                  : t('checkout.void.none')}
              </b>
            </span>
            <span>
              {t('checkout.void.refundAmount')}{' '}
              <b>
                {sar(refunds.filter(item => item.kind === 'cancellation').reduce((sum, item) => sum + item.amount, 0))}
              </b>
            </span>
          </section>
          {onBookingStatus && (
            <Button onClick={() => onBookingStatus(reference)}>{t('checkout.void.viewRefund')}</Button>
          )}
          <Button secondary onClick={documentBack}>
            {t('checkout.void.back')}
          </Button>
        </div>
      </section>
    )
  }

  if (route === 'booking-confirmed') {
    return (
      <section className="checkout-page confirmation-page">
        <div className="checkout-content">
          <div className="checkout-state">
            <div className="svg-emblem confirmed" aria-hidden="true">
              <ConfirmedEmblem />
            </div>
            <p className="eyebrow">{t('checkout.confirmed.eyebrow')}</p>
            <h2>{t('checkout.confirmed.title')}</h2>
            <p className="muted">{t('checkout.confirmed.detail', { name: firstName })}</p>
          </div>
          <Ticket booking={booking} reference={reference} first={first} method={methodLabel} paid={balance.total} />
          <Button onClick={() => openDocument('entry-pass')}>
            <ScanLine size={17} /> {t('checkout.confirmed.pass')}
          </Button>
          <div className="checkout-utilities">
            <button type="button" onClick={addCalendar}>
              <CalendarDays size={17} /> {t('checkout.confirmed.calendar')}
            </button>
            <button type="button" onClick={() => void share(t('checkout.confirmed.shareTitle'))}>
              <Share2 size={17} /> {t('checkout.confirmed.share')}
            </button>
            <button type="button" onClick={() => openExternal(mapsUrl())}>
              <MapPin size={17} /> {t('checkout.confirmed.directions')}
            </button>
            <button type="button" onClick={() => openDocument('invoice')}>
              <ReceiptText size={17} /> {t('checkout.confirmed.invoice')}
            </button>
          </div>
          {showNotice}
        </div>
        <footer className="checkout-bottom-stack">
          <button type="button" className="plain" onClick={onMyGames}>
            {t('checkout.confirmed.games')}
          </button>
        </footer>
      </section>
    )
  }

  if (route === 'entry-pass') {
    return (
      <section className="checkout-page">
        <PageHeader
          className="checkout-header"
          title={t('checkout.pass.title')}
          close
          backLabel={t('checkout.pass.close')}
          back={documentBack}
          right={
            <button
              type="button"
              className="icon-button"
              aria-label={t('checkout.pass.share')}
              onClick={() => void share(t('checkout.confirmed.entryShare'))}
            >
              <Share2 size={17} />
            </button>
          }
        />
        <div className="checkout-content entry-content">
          {series && (
            <label className="entry-picker">
              {t('checkout.pass.session')}
              <select value={passIndex} onChange={event => setPassIndex(Number(event.target.value))}>
                {activePasses.map(({ item, i }) => (
                  <option key={item.date + item.time} value={i}>
                    {shortDate(item.date)} · {hours(item)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {series && activePasses.length < booking.sessions.length && (
            <p className="helper muted">
              {t('checkout.pass.voided', { count: booking.sessions.length - activePasses.length })}
            </p>
          )}
          <article className="entry-ticket">
            <header>
              <PassBandArt sport={booking.sport} />
              <span className="d1-watermark large" aria-hidden="true">
                D1
              </span>
              <div className="entry-brand">
                <GeometricBadge compact />
                <span>
                  <b>{t('app.name')}</b>
                  <small>{t('app.place')}</small>
                </span>
                <Pin kind="success">
                  <CircleCheck size={13} />
                  {changes.some(item => item.index === passIndex)
                    ? t('checkout.pass.rescheduled')
                    : t('checkout.pass.valid')}
                </Pin>
              </div>
              <div className="entry-date">
                <div>
                  <small>{sportTitle(booking.sport)}</small>
                  <h2>{spaceOf(session, booking.sport)}</h2>
                </div>
                <span>
                  {shortDate(session.date)}
                  <b>{hours(session)}</b>
                </span>
              </div>
            </header>
            <Perforation tone="lime" />
            <div className="entry-qr">
              <QR
                key={passIndex}
                data={`DISTRICT1 DEMO ENTRY ${reference} ${session.date} ${session.time} ${englishSpace(session, booking.sport)}`}
                label={t('checkout.pass.qr', { date: shortDate(session.date) })}
              />
              <p>{t('checkout.pass.scan')}</p>
            </div>
            <dl className="entry-facts">
              <div>
                <dt>{t('checkout.pass.player')}</dt>
                <dd>{firstName}</dd>
              </div>
              <div>
                <dt>{t('checkout.pass.entry')}</dt>
                <dd>{gate}</dd>
              </div>
              <div>
                <dt>{t('checkout.pass.ref')}</dt>
                <dd>{ltr(reference)}</dd>
              </div>
            </dl>
            <footer>
              <span>{ltr('SER · ' + reference + '-JBL')}</span>
              <span>{t('checkout.pass.from', { time: ltr(hm(mins(session.time) - 15)) })}</span>
            </footer>
          </article>
          {showNotice}
        </div>
        <footer className="checkout-bottom-stack">
          <button type="button" className="plain" onClick={documentBack}>
            <ArrowLeft size={14} aria-hidden="true" /> {t('checkout.pass.back')}
          </button>
        </footer>
      </section>
    )
  }

  const refundTotal = refunds.reduce((sum, item) => sum + item.amount, 0)
  const differenceRefunds = refunds
    .filter(item => item.kind === 'difference')
    .reduce((sum, item) => sum + item.amount, 0)
  const paidTotal = balance.total + differenceRefunds

  return (
    <section className="checkout-page invoice-page">
      <InvoiceRings />
      <span className="d1-watermark invoice" aria-hidden="true">
        D1
      </span>
      <PageHeader
        className="checkout-header"
        title={t('checkout.invoice.title')}
        back={documentBack}
        right={
          voided ? (
            <Pin kind="caution">{t('checkout.invoice.cancelled')}</Pin>
          ) : (
            <Pin kind="success">{t('checkout.invoice.paid')}</Pin>
          )
        }
      />
      <div className="checkout-content">
        <InvoicePaper
          venue={t('checkout.invoice.venue')}
          sampleLabel={t('checkout.invoice.sample')}
          invoiceId={invoiceId}
          billedLabel={t('checkout.invoice.billed')}
          customerName={player}
          customerPhone={masked}
          refLabel={t('checkout.invoice.ref')}
          refValue={reference}
          dateMeta={compactYear(first.date)}
          service={
            <>
              <small>{t('checkout.invoice.service')}</small>
              <h3>
                {sportTitle(booking.sport)} · {spaceOf(first, booking.sport)}
              </h3>
              {series ? (
                <SessionList booking={booking} />
              ) : (
                <p>
                  {t('checkout.invoice.single', {
                    date: longDate(first.date),
                    range: hours(first),
                    minutes: t('unit.minutes', { count: first.duration }),
                  })}
                </p>
              )}
            </>
          }
          breakdown={<MoneyRows balance={balance} sessions={booking.sessions} />}
          paidLine={t('checkout.invoice.paidLine', { method: methodLabel, amount: sar(paidTotal, true) })}
          notes={
            <>
              {changes.map(item => (
                <p key={item.at + item.index} className="invoice-paid">
                  {t('checkout.invoice.moved', {
                    from: shortDate(item.from.date) + ' ' + ltr(item.from.time),
                    to: shortDate(item.to.date) + ' ' + ltr(item.to.time),
                  })}
                  {item.diff > 0 ? t('checkout.invoice.additional', { amount: sar(item.diff, true) }) : ''}
                </p>
              ))}
              {refunds.map(item => (
                <p key={item.ref} className="invoice-paid">
                  {t('checkout.invoice.refundLine', {
                    kind:
                      item.kind === 'difference'
                        ? t('checkout.invoice.differenceRefund')
                        : t('checkout.invoice.cancelRefund'),
                    ref: ltr(item.ref),
                    amount: sar(item.amount, true),
                    status:
                      item.status === 'processing' ? t('checkout.invoice.processing') : t('checkout.invoice.notDue'),
                  })}
                </p>
              ))}
              {refundTotal > 0 && (
                <p className="invoice-paid">
                  <b>{t('checkout.invoice.net', { amount: sar(paidTotal - refundTotal, true) })}</b>
                </p>
              )}
            </>
          }
          qrTitle={t('checkout.invoice.qrTitle')}
          qrDetail={t('checkout.invoice.qrDetail')}
          qrData={`DISTRICT1 DEMO INVOICE ${invoiceId} ${reference} ${englishSar(balance.total, true)}`}
          qrLabel={t('checkout.invoice.qr')}
        />
        <div className="invoice-actions">
          <Button onClick={() => void downloadInvoice()}>
            <Download size={16} /> {t('checkout.invoice.download')}
          </Button>
          <Button secondary onClick={() => void shareInvoice()}>
            <Share2 size={16} /> {t('checkout.invoice.share')}
          </Button>
        </div>
        {getLang() === 'ar' && <p className="helper muted invoice-note">{t('checkout.invoice.pdfNote')}</p>}
        {showNotice}
        <Button secondary onClick={documentBack}>
          {t('checkout.invoice.back')}
        </Button>
      </div>
    </section>
  )
}
