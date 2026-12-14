// Screens 23–31: booking review, guest details, payment states, confirmation, entry pass and invoice.
// Payments are simulated. Browser features (files, sharing, maps) go through src/platform.
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Check, CircleCheck, ChevronDown, ChevronRight, CircleAlert, Clock3, Pencil, Download, LockKeyhole, MapPin, Plus, ReceiptText, ScanLine, Share2, ShieldCheck, UserRound, X } from 'lucide-react'
import QRCode from 'qrcode'
import { getLang, t, tNodes, ltr } from './i18n'
import { PHOTOS } from './domain/venue'
import { compactYear, hm, hours, longDate, mins, sar, shortDate, maskedPhone } from './domain/format'
import { invoiceIdFor } from './domain/transactions'
import { mapsUrl, openExternal, saveFile, shareFile, shareText } from './platform'
import { gateOf, methodName, minutes, spaceOf, sportTitle } from './ui/labels'
import { AppleLogo, ApplePayMark, ConfirmedEmblem, ExpiredCourtMark, ExpiredEmblem, FailedEmblem, GuestRing, InvoiceRings, MastercardMark, MemberCardArt, PassBandArt, Perforation, PhotoTick, ProcessingEmblem, SummaryRing, TicketHeaderArt } from './assets/illustrations/checkout'
import './checkout.css'

export const checkoutRoutes = ['booking-review', 'guest-details', 'payment-method', 'payment-processing', 'payment-failed', 'reservation-expired', 'booking-confirmed', 'entry-pass', 'invoice']
const methods = [
  { id: 'apple', logo: 'Pay' }, { id: 'mada', logo: 'mada' }, { id: 'visa', logo: 'VISA' }, { id: 'mastercard', logo: '' },
]
const totals = sessions => {
  const cents = sessions.reduce((sum, item) => sum + Math.round(item.amount * 100), 0)
  const net = Math.round(cents / 1.15)
  return { total: cents / 100, net: net / 100, vat: (cents - net) / 100 }
}
// Calendar files and PDFs stay in English so every calendar app and accounting tool can read them.
const englishCourt = session => 'Court ' + String(session.court + 1).padStart(2, '0')
const englishPitch = { north: 'North Pitch', southwest: 'South Pitch', southeast: 'South-east Zone' }
const englishSpace = (session, sport) => sport === 'football' ? (session.format === 'Full Pitch' ? 'Full Pitch' : (englishPitch[session.zone] || 'North Pitch') + ' · ' + (session.format || '7-a-side'))
  : englishCourt(session) + (sport === 'padel' ? ' · ' + (session.court === 0 ? 'Panoramic Glass' : 'Championship') : '')
const englishDay = date => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(date + 'T12:00:00Z'))
const englishHours = session => session.time + '-' + hm(mins(session.time) + session.duration)
const englishTitle = { padel: 'Padel Pavilion', football: 'Football Arena', badminton: 'Badminton Courts' }
const englishSar = (value, decimal) => 'SAR ' + Number(value).toLocaleString('en-GB', { minimumFractionDigits: decimal ? 2 : 0, maximumFractionDigits: 2 })
const englishMethod = { apple: 'Apple Pay', mada: 'mada', visa: 'Visa', mastercard: 'Mastercard' }

// Shared by checkout and My Games: one .ics file for any set of booked sessions.
export function downloadCalendar(bookings, name) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const dateTime = (item, time) => item.date.replace(/-/g, '') + 'T' + time.replace(':', '') + '00'
  const events = bookings.flatMap(booking => booking.sessions.map(item => ['BEGIN:VEVENT', 'UID:' + booking.reference + '-' + item.date + '-' + item.time.replace(':', '') + '@district1.example', 'DTSTAMP:' + stamp, 'DTSTART;TZID=Asia/Riyadh:' + dateTime(item, item.time), 'DTEND;TZID=Asia/Riyadh:' + dateTime(item, hm(mins(item.time) + item.duration)), 'SUMMARY:' + englishTitle[booking.sport] + ' - ' + englishSpace(item, booking.sport), 'DESCRIPTION:Booking ' + booking.reference, 'LOCATION:District 1 Jubail', 'END:VEVENT'].join('\r\n')))
  saveFile(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//District 1//Demo//EN', ...events, 'END:VCALENDAR', ''].join('\r\n'), name + '.ics', 'text/calendar')
}
// Returns a notice to show, or '' when the platform share sheet handled it.
export async function shareBooking(title, booking, sessions = booking.sessions) {
  const text = `${title} · ${t('app.name')} · ${booking.reference} · ${sportTitle(booking.sport)} · ${sessions.map(item => shortDate(item.date) + ' ' + hours(item)).join(', ')}`
  const result = await shareText(title, text)
  return result === 'copied' ? t('checkout.confirmed.copied') : result === 'unavailable' ? text : ''
}
function Pin({ children, kind = '' }) { return <span className={'checkout-pin ' + kind}>{children}</span> }
function CheckHeader({ title, detail, back, close = false, right }) {
  return <header className="checkout-header">{back && <button className="icon-button" aria-label={close ? t('checkout.pass.close') : t('action.back')} onClick={back}>{close ? <X size={18}/> : <ArrowLeft size={18}/>}</button>}
    <div><h1>{title}</h1>{detail && <p>{detail}</p>}</div>{right}</header>
}
function PayBar({ price, label, onClick, disabled, apple = false, standalone = false, type = 'button', form }) {
  return <footer className="checkout-bar">{!standalone && price !== undefined && <div><strong>{sar(price)}</strong><small>{t('unit.vatIncluded')}</small></div>}
    <button type={type} form={form} className={`button ${apple ? 'pay-apple' : 'primary'}`} onClick={onClick} disabled={disabled}>{apple && <AppleLogo/>}{label}{!apple && <ArrowRight size={16}/>}</button></footer>
}
export function GeometricBadge({ compact = false }) { return <span className={compact ? 'd1-tile compact' : 'd1-tile'} aria-hidden="true">D1</span> }
function MoneyRows({ balance, sessions = [] }) {
  const standard = sessions.reduce((sum, item) => sum + (item.standard ?? item.amount), 0)
  const discount = Math.round((standard - balance.total) * 100) / 100
  return <dl className="checkout-money">{discount > 0 && <><div><dt>{t('checkout.money.standard')}</dt><dd>{sar(standard, true)}</dd></div><div className="member-discount"><dt>{t('checkout.money.member')}</dt><dd>−{sar(discount, true)}</dd></div></>}<div><dt>{t('checkout.money.net')}</dt><dd>{sar(balance.net, true)}</dd></div><div><dt>{t('checkout.money.vat')}</dt><dd>{sar(balance.vat, true)}</dd></div><div className="checkout-total"><dt>{t('checkout.money.total')}</dt><dd>{sar(balance.total)}</dd></div></dl>
}
function SessionList({ booking }) {
  return booking.sessions.length > 1 && <ul className="checkout-sessions">{booking.sessions.map(session => <li key={session.date + session.time}><span>{shortDate(session.date)} · {hours(session)} · {spaceOf(session, booking.sport)}</span><b>{sar(session.amount)}</b></li>)}</ul>
}
function BookingCard({ booking, onEdit, guest = false, compact = false }) {
  const [first] = booking.sessions
  return <article className={'checkout-reservation ' + (compact ? 'no-photo' : '')}>
    {compact ? <><span className="d1-watermark" aria-hidden="true">D1</span><GuestRing/></> : <div className="reservation-photo"><img src={PHOTOS[booking.sport]} alt=""/><PhotoTick/></div>}
    <div><div className="reservation-top"><p className="eyebrow">{t('app.place')}</p>{onEdit && <button onClick={onEdit} className="edit-pill"><Pencil size={12} aria-hidden="true"/>{t('action.edit')}</button>}{guest && <Pin>{t('checkout.card.guestRate')}</Pin>}</div>
      <h2>{sportTitle(booking.sport)}</h2><strong>{spaceOf(first, booking.sport)}</strong>
      <div className="reservation-descriptor"><span>{booking.sessions.length > 1 ? t('checkout.card.weekly', { count: booking.sessions.length }) : shortDate(first.date)}<b>{hours(first)}</b></span><span>{t('checkout.card.duration')}<b>{minutes(first.duration)}</b></span></div>
    </div>
  </article>
}
function PaymentOptions({ method, setMethod, extra, setExtra }) {
  const options = extra ? [...methods, { id: 'demo-card', logo: 'CARD' }] : methods
  return <section><h2>{t('checkout.pay.select')}</h2><div className="payment-options" role="radiogroup" aria-label={t('checkout.pay.selectLabel')}>
    {options.map(item => <button key={item.id} role="radio" aria-checked={method === item.id} onClick={() => setMethod(item.id)}><span className={`method-logo logo-${item.id}`} dir="ltr">{item.id === 'apple' ? <ApplePayMark/> : item.id === 'mastercard' ? <MastercardMark/> : item.id === 'mada' ? methodName('mada') : item.logo}</span><span><strong>{methodName(item.id)}</strong><small dir="auto">{t('checkout.methodDetail.' + item.id)}</small></span><i aria-hidden="true"/></button>)}
    {!extra && <button className="add-method" onClick={() => { setExtra(true); setMethod('demo-card') }}><span className="method-logo add-logo"><Plus size={17}/></span><span><strong>{t('checkout.pay.add')}</strong><small>{t('checkout.pay.addDetail')}</small></span><ChevronRight size={16}/></button>}
  </div></section>
}
function StatusEmblem({ kind = 'good', children }) { return <div className={'checkout-emblem ' + kind} aria-hidden="true"><span>{children}</span></div> }
export function QR({ data, label }) {
  const [image, setImage] = useState('')
  useEffect(() => {
    let active = true
    QRCode.toDataURL(data, { width: 300, margin: 4, errorCorrectionLevel: 'M' }).then(url => { if (active) setImage(url) }).catch(() => { if (active) setImage('') })
    return () => { active = false }
  }, [data])
  return <div className="checkout-qr">{image ? <img src={image} alt={label}/> : <span role="status">{t('checkout.qrPreparing')}</span>}</div>
}
function Ticket({ booking, reference, first, method, paid }) {
  return <article className="checkout-ticket">
    <header><TicketHeaderArt/><span className="d1-watermark" aria-hidden="true">D1</span><GeometricBadge compact/><div><strong>{t('app.name')}</strong><small>{t('checkout.confirmed.ticketSub')}</small></div><div className="ticket-ref"><small>{t('checkout.confirmed.ref')}</small><strong>{ltr(reference)}</strong></div></header>
    <Perforation/>
    <div className="ticket-body"><div className="ticket-top"><div><h2>{sportTitle(booking.sport)}</h2><p className="muted">{spaceOf(first, booking.sport)}</p></div><Pin kind="success">{t('status.confirmed')}</Pin></div>
      <div className="ticket-meta"><span>{t('checkout.confirmed.date')}<b>{booking.sessions.length > 1 ? t('checkout.confirmed.fromDate', { count: booking.sessions.length, date: shortDate(first.date) }) : shortDate(first.date)}</b></span><span>{t('checkout.confirmed.time')}<b>{hours(first)}</b></span></div>
      <SessionList booking={booking}/>
      <div className="ticket-paid"><span>{t('checkout.confirmed.paidVia', { method })}</span><strong>{t('checkout.confirmed.paid', { amount: sar(paid) })}</strong></div></div>
  </article>
}

export function CheckoutScreens({ route, go, booking, guest, account, returnToAvailability, onTerms, onSignIn, onPaid, selectPaymentOutcome, onMyGames, receipt, passStart = 0, onBookingStatus, memberNote }) {
  const [agreed, setAgreed] = useState(false)
  const [contact, setContact] = useState(() => booking.contact || { name: '', phone: '', email: '' })
  const [method, setMethod] = useState(receipt?.method || 'apple')
  const [extra, setExtra] = useState(false)
  const [currentResult, setCurrentResult] = useState('success')
  const [guestSubmitted, setGuestSubmitted] = useState(false)
  const [started, setStarted] = useState(false)
  const [paidAt, setPaidAt] = useState(receipt?.paidAt || null)
  const activePasses = booking.sessions.map((item, i) => ({ item, i })).filter(({ item }) => item.status !== 'cancelled')
  const [passIndex, setPassIndex] = useState(() => activePasses.some(({ i }) => i === passStart) ? passStart : (activePasses[0]?.i ?? 0))
  const [notice, setNotice] = useState('')
  const [holdUntil] = useState(() => Date.now() + 600000)
  const [now, setNow] = useState(Date.now)
  const [paymentOrigin, setPaymentOrigin] = useState('booking-review')
  const [returnPage, setReturnPage] = useState('booking-confirmed')
  const active = checkoutRoutes.includes(route)
  const beforePay = ['booking-review', 'guest-details', 'payment-method', 'payment-failed'].includes(route)
  const rawContact = guest ? contact : account
  const guestReady = Boolean(contact.name.trim() && /^5[0-9]{8}$/.test(contact.phone) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email))
  const player = rawContact.name.trim() || t('checkout.guestPlayer')
  const firstName = player.split(/\s+/)[0]
  const first = booking.sessions[0]
  const series = booking.sessions.length > 1
  const session = booking.sessions[passIndex] || first
  const balance = totals(booking.sessions)
  const reference = booking.reference || (series ? 'SR-1001' : 'D1-1001')
  const methodLabel = methodName(method)
  const invoiceId = invoiceIdFor(reference)
  const voided = activePasses.length === 0
  const refunds = booking.refunds || []
  const changes = booking.changes || []
  const gate = gateOf(booking.sport)
  const masked = maskedPhone(rawContact.phone || '')
  const remain = Math.max(0, Math.ceil((holdUntil - now) / 1000))
  const timeLeft = ltr(String(Math.floor(remain / 60)).padStart(2, '0') + ':' + String(remain % 60).padStart(2, '0'))
  const documentBack = () => {
    const from = history.state?.from
    go(['home', 'booking-details', 'my-games', 'booking-rescheduled', 'booking-cancelled', 'payments', 'notifications', 'help'].includes(from) ? from : returnPage)
  }
  const guestErrors = { name: !contact.name.trim(), phone: !/^5[0-9]{8}$/.test(contact.phone), email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) }

  useEffect(() => {
    if (!beforePay || paidAt) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [beforePay, paidAt])
  useEffect(() => {
    if (!paidAt && beforePay && remain === 0) go('reservation-expired', true)
  }, [beforePay, remain, paidAt])
  useEffect(() => {
    if (route !== 'payment-processing' || !started || paidAt) return
    const timer = setTimeout(finishPayment, 1600)
    return () => clearTimeout(timer)
  }, [route, started, currentResult, paidAt])

  function finishPayment() {
    if (currentResult === 'failed') { go('payment-failed', true); return }
    if (currentResult === 'expired') { go('reservation-expired', true); return }
    const timestamp = new Date().toISOString()
    setPaidAt(timestamp)
    onPaid({ reference, method, paidAt: timestamp, contact: guest ? contact : null })
    go('booking-confirmed', true)
  }
  const begin = () => {
    if (paidAt) { go('booking-confirmed', true); return }
    if (Date.now() >= holdUntil) { go('reservation-expired', true); return }
    setCurrentResult(selectPaymentOutcome()); setStarted(true); go('payment-processing', true)
  }
  const advanceReview = () => {
    if (!agreed) return
    if (guest && !guestReady) { go('guest-details'); return }
    setPaymentOrigin('booking-review'); go('payment-method')
  }
  const openDocument = destination => { setReturnPage(route); go(destination) }
  const share = async title => {
    const message = await shareBooking(title, { ...booking, reference }, activePasses.map(({ item }) => item))
    if (message) setNotice(message)
  }
  const addCalendar = () => downloadCalendar([{ ...booking, reference, sessions: activePasses.map(({ item }) => item) }], reference)
  const createInvoice = async () => {
    const { jsPDF } = await import('jspdf')
    const pdf = new jsPDF()
    pdf.setFontSize(25); pdf.text('DISTRICT 1', 18, 25)
    pdf.setFontSize(11); pdf.text('Jubail, KSA   |   Sample tax invoice', 18, 34)
    pdf.text(`${invoiceId}  /  ${reference}`, 18, 44); pdf.text('Billed to ' + (/^[\x00-\x7F]*$/.test(player) ? player : 'District 1 member'), 18, 53)
    let y = 66
    for (const item of booking.sessions) { pdf.text(`${englishDay(item.date)}  ${englishHours(item)}  |  ${englishSpace(item, booking.sport)}  |  ${englishSar(item.amount, true)}`, 18, y); y += 8 }
    pdf.text([`Subtotal: ${englishSar(balance.net, true)}`, `VAT (15%): ${englishSar(balance.vat, true)}`, `Total paid: ${englishSar(balance.total, true)} via ${englishMethod[method] || 'Demo payment card'}`], 18, y + 5)
    pdf.addImage(await QRCode.toDataURL('DISTRICT1 DEMO INVOICE ' + invoiceId + ' ' + englishSar(balance.total, true)), 'PNG', 18, y + 26, 37, 37)
    pdf.text('Demo billing QR. Not valid for gate entry.', 18, y + 70)
    return pdf
  }
  const downloadInvoice = async () => {
    try { (await createInvoice()).save(invoiceId + '.pdf') } catch { setNotice(t('checkout.invoice.pdfError')) }
  }
  const shareInvoice = async () => {
    try {
      const pdf = await createInvoice()
      const result = await shareFile(t('app.name') + ' · ' + invoiceId, pdf.output('blob'), invoiceId + '.pdf')
      if (result === 'unavailable') { pdf.save(invoiceId + '.pdf'); setNotice(t('checkout.invoice.downloaded')) }
    } catch { setNotice(t('checkout.invoice.shareError')) }
  }
  const showNotice = notice && <p className="checkout-notice" role="status">{notice}</p>
  if (!active) return null
  if (['booking-confirmed', 'entry-pass', 'invoice'].includes(route) && !paidAt) return <section className="checkout-page"><CheckHeader title={t('checkout.void.status')} back={() => go('booking-review')}/><div className="checkout-content"><p className="muted">{t('checkout.paidOnly')}</p><button className="button primary" onClick={() => go('booking-review')}>{t('checkout.pay.backToReview')}</button></div></section>

  if (route === 'booking-review') return <section className="checkout-page"><CheckHeader title={t('checkout.review.title')} back={returnToAvailability} right={<Pin kind="timer"><Clock3 size={13}/>{timeLeft}</Pin>}/>
    <div className="checkout-content"><BookingCard booking={booking} onEdit={returnToAvailability}/><SessionList booking={booking}/>
      <div className="checkout-panel player-row"><span className="checkout-avatar"><UserRound size={19}/></span><div><small>{t('checkout.review.player')}</small><strong>{guest && !contact.name ? t('checkout.review.addDetails') : player}</strong>{masked && <span>{masked}</span>}</div>{guest && <button className="text-link" onClick={() => go('guest-details')}>{t('action.edit')}</button>}</div>
      {!guest && memberNote && <div className="checkout-membership"><MemberCardArt/><GeometricBadge/><div><strong>{memberNote.title}</strong><p>{memberNote.detail}</p></div></div>}
      <section className="checkout-panel"><h2>{t('checkout.review.breakdown')}</h2><MoneyRows balance={balance} sessions={booking.sessions}/></section>
      <section className="checkout-panel policy-panel"><strong><CircleAlert size={16}/> {t('checkout.review.policy')}</strong><p className="muted">{series ? t('checkout.review.policySeries') : t('checkout.review.policySingle', { date: shortDate(first.date) })}</p><details><summary>{t('checkout.review.policyDetails')} <ChevronDown size={15}/></summary><p>{t('checkout.review.policyBody')}</p></details></section>
      <div className="checkout-panel checkout-consent"><input id="booking-consent" type="checkbox" checked={agreed} onChange={event => setAgreed(event.target.checked)}/><label htmlFor="booking-consent">{tNodes('checkout.review.consent', { terms: <button type="button" className="text-link" onClick={() => onTerms('bookingTerms')}>{t('checkout.review.terms')}</button>, waiver: <button type="button" className="text-link" onClick={() => onTerms('waiver')}>{t('checkout.review.waiver')}</button> })}</label></div>
    </div><PayBar price={balance.total} label={guest && !guestReady ? t('checkout.review.toGuest') : t('checkout.review.toPayment')} disabled={!agreed} onClick={advanceReview}/></section>

  if (route === 'guest-details') return <section className="checkout-page"><CheckHeader title={t('checkout.guest.title')} detail={t('checkout.guest.detail')} back={() => go('booking-review')} right={<button className="pill checkout-sign-in" onClick={onSignIn}>{t('action.signIn')}</button>}/>
    <div className="checkout-content"><BookingCard booking={booking} guest compact/><SessionList booking={booking}/>
      <form className="checkout-form" id="guest-checkout" noValidate onSubmit={event => { event.preventDefault(); setGuestSubmitted(true); if (!guestReady) return; if (!agreed) { go('booking-review'); return } setPaymentOrigin('guest-details'); go('payment-method') }}>
        <label htmlFor="guest-name">{t('checkout.guest.name')}</label><input required id="guest-name" autoComplete="name" value={contact.name} onChange={event => setContact({ ...contact, name: event.target.value })} placeholder={t('checkout.guest.namePlaceholder')} maxLength={80} aria-invalid={guestSubmitted && guestErrors.name} aria-describedby={guestSubmitted && guestErrors.name ? 'guest-name-error' : undefined}/>{guestSubmitted && guestErrors.name && <p id="guest-name-error" className="error" role="alert">{t('checkout.guest.nameError')}</p>}
        <label htmlFor="guest-mobile">{t('checkout.guest.mobile')}</label><div className="phone-field" dir="ltr"><span>+966</span><input required id="guest-mobile" type="tel" inputMode="numeric" autoComplete="tel-national" pattern="5[0-9]{8}" title={t('checkout.guest.mobileHint')} value={contact.phone} onChange={event => setContact({ ...contact, phone: event.target.value.replace(/\D/g, '').slice(0, 9) })} placeholder="5X XXX XXXX" aria-invalid={guestSubmitted && guestErrors.phone} aria-describedby={guestSubmitted && guestErrors.phone ? 'guest-phone-error' : undefined}/></div>{guestSubmitted && guestErrors.phone && <p id="guest-phone-error" className="error" role="alert">{t('checkout.guest.mobileError')}</p>}
        <p className="helper muted">{t('checkout.guest.mobileHelp')}</p>
        <label htmlFor="guest-email">{t('checkout.guest.email')}</label><input required id="guest-email" type="email" dir="ltr" autoComplete="email" value={contact.email} onChange={event => setContact({ ...contact, email: event.target.value })} placeholder="name@example.com" aria-invalid={guestSubmitted && guestErrors.email} aria-describedby={guestSubmitted && guestErrors.email ? 'guest-email-error' : undefined}/>{guestSubmitted && guestErrors.email && <p id="guest-email-error" className="error" role="alert">{t('checkout.guest.emailError')}</p>}
        <p className="helper muted">{t('checkout.guest.emailHelp')}</p>
      </form>
      <button className="checkout-membership guest-member-callout" onClick={onSignIn}><GeometricBadge/><span><strong>{t('checkout.guest.member')}</strong><span>{t('checkout.guest.memberDetail')}</span></span><ChevronRight size={16}/></button>
      <section className="checkout-panel"><MoneyRows balance={balance} sessions={booking.sessions}/></section>
      <p className="helper muted">{tNodes('checkout.guest.privacy', { notice: <button className="text-link" onClick={() => onTerms('privacy')}>{t('checkout.guest.notice')}</button> })}</p>
    </div><PayBar price={balance.total} label={t('checkout.guest.submit')} type="submit" form="guest-checkout"/></section>

  if (route === 'payment-method' && !paidAt && (!agreed || (guest && !guestReady))) return <section className="checkout-page">
    <CheckHeader title={t('checkout.pay.title')} back={() => go('booking-review')}/><div className="checkout-content"><BookingCard booking={booking} guest={guest} compact/><p className="muted">{t('checkout.pay.guard')}</p><button className="button primary" onClick={() => go('booking-review')}>{t('checkout.pay.backToReview')}</button></div>
  </section>
  if (route === 'payment-method') return <section className="checkout-page"><CheckHeader title={t('checkout.pay.title')} back={() => go(paymentOrigin)} right={<Pin><LockKeyhole size={13}/> {t('checkout.pay.demo')}</Pin>}/>
    <div className="checkout-content"><section className="checkout-panel payment-overview"><SummaryRing/><div><div><strong>{sportTitle(booking.sport)} · {spaceOf(first, booking.sport)}</strong><p className="muted">{series ? t('checkout.pay.sessions', { count: booking.sessions.length }) : shortDate(first.date) + ' · ' + hours(first)}</p></div><span><strong>{sar(balance.total)}</strong><small>{t('unit.vatIncluded')}</small></span></div>
      <details><summary>{t('checkout.pay.breakdown')} <ChevronDown size={15}/></summary><SessionList booking={booking}/><MoneyRows balance={balance} sessions={booking.sessions}/></details></section>
      <PaymentOptions {...{ method, setMethod, extra, setExtra }}/><p className="helper payment-hint"><ShieldCheck size={17}/> {t('demo.simulated')}</p></div>
    <PayBar label={t('checkout.pay.button', { amount: sar(balance.total) })} apple={method === 'apple'} standalone disabled={!agreed || (guest && !guestReady)} onClick={begin}/></section>

  if (route === 'payment-processing') return <section className="checkout-page state-page"><span className="ambient-glow" aria-hidden="true"/><CheckHeader title={<><i className="brand-dot" aria-hidden="true"/>{t('app.name')}</>} right={<Pin><LockKeyhole size={13}/> {t('checkout.processing.badge')}</Pin>}/>
    <div className="checkout-content"><div className="checkout-state"><div className="svg-emblem processing" aria-hidden="true"><ProcessingEmblem/><GeometricBadge/></div><h2>{t('checkout.processing.title')}</h2><p className="muted">{t('checkout.processing.detail', { amount: sar(balance.total), method: methodLabel })}</p></div>
      <section className="checkout-panel processing-steps"><div className="done"><i><Check size={13}/></i> {t('checkout.processing.authorized')} <b>{t('checkout.processing.done')}</b></div><div className="active"><i><span/></i> {series ? t('checkout.processing.allocations') : t('checkout.processing.allocation')} <b>{t('checkout.processing.active')}</b></div><div className="next"><i><span/></i> {t('checkout.processing.issuing')} <b>{t('checkout.processing.next')}</b></div></section>
      <section className="checkout-panel payment-context"><span>{t('checkout.processing.facility')} <b>{sportTitle(booking.sport)}</b></span><span>{series ? t('checkout.processing.series') : t('checkout.processing.session')} <b>{series ? t('checkout.pay.sessions', { count: booking.sessions.length }) : `${shortDate(first.date)} · ${hours(first)}`}</b></span><span>{t('checkout.processing.method')} <b>{methodLabel}</b></span><span>{t('checkout.processing.total')} <b>{sar(balance.total)}</b></span><SessionList booking={booking}/></section>
      <button className="button secondary" onClick={() => started ? finishPayment() : go('payment-method')}>{started ? t('checkout.processing.refresh') : t('checkout.processing.back')}</button></div><p className="processing-note">{t('checkout.processing.keepOpen')}</p></section>

  if (route === 'payment-failed') return <section className="checkout-page state-page"><CheckHeader title={t('checkout.pay.title')} back={() => go('payment-method', true)} right={<Pin><Clock3 size={13}/>{timeLeft}</Pin>}/>
    <div className="checkout-content"><div className="checkout-state"><div className="svg-emblem failed" aria-hidden="true"><FailedEmblem/><b>!</b></div><h2>{t('checkout.failed.title')}</h2><p className="muted">{t('checkout.failed.detail')}</p></div><BookingCard booking={booking} compact/><section className="checkout-panel payment-context"><span>{t('checkout.failed.method')} <b>{methodLabel}</b></span><span>{t('checkout.failed.hold')} <b>{t('checkout.failed.holdValue', { time: timeLeft })}</b></span><span>{t('checkout.failed.total')} <b>{sar(balance.total)}</b></span></section></div>
    <div className="checkout-bottom-stack"><button className="button primary" onClick={begin}>{t('checkout.failed.retry')}</button><button className="button secondary" onClick={() => go('payment-method', true)}>{t('checkout.failed.change')}</button></div></section>

  if (route === 'reservation-expired') return <section className="checkout-page state-page"><CheckHeader title={t('checkout.expired.header')} back={returnToAvailability}/>
    <div className="checkout-content"><div className="checkout-state"><div className="svg-emblem expired" aria-hidden="true"><ExpiredEmblem/><Clock3 size={28}/></div><h2>{t('checkout.expired.title')}</h2><p className="muted">{t('checkout.expired.detail')}</p></div><section className="checkout-panel previous-selection"><ExpiredCourtMark/><div className="checkout-row-title"><h2>{t('checkout.expired.previous')}</h2><Pin kind="caution">{t('checkout.expired.badge')}</Pin></div><p>{sportTitle(booking.sport)} · {spaceOf(first, booking.sport)}</p><p className="muted struck">{shortDate(first.date)} · {hours(first)}</p><SessionList booking={booking}/></section>{booking.alternatives?.length > 0 && <section><h2>{t('checkout.expired.tonight', { space: spaceOf(first, booking.sport) })}</h2><div className="payment-options">{booking.alternatives.map(slot => <button key={slot.time} aria-label={t('checkout.expired.option', { range: hours({ ...first, time: slot.time }), minutes: minutes(first.duration), price: sar(slot.rate) })} onClick={() => returnToAvailability(slot.time)}><span><strong>{hours({ ...first, time: slot.time })}</strong><small>{minutes(first.duration)}</small></span><b>{sar(slot.rate)}</b><ChevronRight size={15}/></button>)}</div></section>}<p className="helper payment-hint"><ShieldCheck size={17}/> {t('demo.noFunds')}</p></div>
    <PayBar label={t('checkout.expired.back')} standalone onClick={returnToAvailability}/></section>

  if (voided && (route === 'booking-confirmed' || route === 'entry-pass')) return <section className="checkout-page"><CheckHeader title={route === 'entry-pass' ? t('checkout.void.pass') : t('checkout.void.status')} close={route === 'entry-pass'} back={documentBack}/>
    <div className="checkout-content"><div className="checkout-state"><StatusEmblem kind="error"><X size={28}/></StatusEmblem><p className="eyebrow">{t('checkout.void.eyebrow')}</p><h2>{t('checkout.void.title')}</h2><p className="muted">{t('checkout.void.detail', { title: sportTitle(booking.sport), ref: ltr(reference) })}</p></div>
      <section className="checkout-panel payment-context"><span>{t('checkout.void.bookingStatus')} <b>{t('status.cancelled')}</b></span><span>{t('checkout.void.refundStatus')} <b>{refunds.some(item => item.status === 'processing') ? t('checkout.void.processing') : t('checkout.void.none')}</b></span><span>{t('checkout.void.refundAmount')} <b>{sar(refunds.filter(item => item.kind === 'cancellation').reduce((sum, item) => sum + item.amount, 0))}</b></span></section>
      {onBookingStatus && <button className="button primary" onClick={() => onBookingStatus(reference)}>{t('checkout.void.viewRefund')}</button>}
      <button className="button secondary" onClick={documentBack}>{t('checkout.void.back')}</button></div></section>

  if (route === 'booking-confirmed') return <section className="checkout-page confirmation-page"><div className="checkout-content">
    <div className="checkout-state"><div className="svg-emblem confirmed" aria-hidden="true"><ConfirmedEmblem/></div><p className="eyebrow">{t('checkout.confirmed.eyebrow')}</p><h2>{t('checkout.confirmed.title')}</h2><p className="muted">{t('checkout.confirmed.detail', { name: firstName })}</p></div>
    <Ticket {...{ booking, reference, first }} method={methodLabel} paid={balance.total}/>
    <button className="button primary" onClick={() => openDocument('entry-pass')}><ScanLine size={17}/> {t('checkout.confirmed.pass')}</button>
    <div className="checkout-utilities"><button onClick={addCalendar}><CalendarDays size={17}/> {t('checkout.confirmed.calendar')}</button><button onClick={() => share(t('checkout.confirmed.shareTitle'))}><Share2 size={17}/> {t('checkout.confirmed.share')}</button><button onClick={() => openExternal(mapsUrl('District 1 Jubail'))}><MapPin size={17}/> {t('checkout.confirmed.directions')}</button><button onClick={() => openDocument('invoice')}><ReceiptText size={17}/> {t('checkout.confirmed.invoice')}</button></div>
    {showNotice}
  </div><footer className="checkout-bottom-stack"><button className="plain" onClick={onMyGames}>{t('checkout.confirmed.games')}</button></footer></section>

  if (route === 'entry-pass') return <section className="checkout-page"><CheckHeader title={t('checkout.pass.title')} close back={documentBack} right={<button className="icon-button" aria-label={t('checkout.pass.share')} onClick={() => share(t('checkout.confirmed.entryShare'))}><Share2 size={17}/></button>}/>
    <div className="checkout-content entry-content">
      {series && <label className="entry-picker">{t('checkout.pass.session')}<select value={passIndex} onChange={event => setPassIndex(Number(event.target.value))}>{activePasses.map(({ item, i }) => <option key={item.date + item.time} value={i}>{shortDate(item.date)} · {hours(item)}</option>)}</select></label>}
      {series && activePasses.length < booking.sessions.length && <p className="helper muted">{t('checkout.pass.voided', { count: booking.sessions.length - activePasses.length })}</p>}
      <article className="entry-ticket"><header><PassBandArt/><span className="d1-watermark large" aria-hidden="true">D1</span><div className="entry-brand"><GeometricBadge compact/><span><b>{t('app.name')}</b><small>{t('app.place')}</small></span><Pin kind="success"><CircleCheck size={13}/>{changes.some(item => item.index === passIndex) ? t('checkout.pass.rescheduled') : t('checkout.pass.valid')}</Pin></div><div className="entry-date"><div><small>{sportTitle(booking.sport)}</small><h2>{spaceOf(session, booking.sport)}</h2></div><span>{shortDate(session.date)}<b>{hours(session)}</b></span></div></header>
        <Perforation tone="lime"/>
        <div className="entry-qr"><QR key={passIndex} data={`DISTRICT1 DEMO ENTRY ${reference} ${session.date} ${session.time} ${englishSpace(session, booking.sport)}`} label={t('checkout.pass.qr', { date: shortDate(session.date) })}/><p>{t('checkout.pass.scan')}</p></div>
        <dl className="entry-facts"><div><dt>{t('checkout.pass.player')}</dt><dd>{firstName}</dd></div><div><dt>{t('checkout.pass.entry')}</dt><dd>{gate}</dd></div><div><dt>{t('checkout.pass.ref')}</dt><dd>{ltr(reference)}</dd></div></dl>
        <footer><span>{ltr('SER · ' + reference + '-JBL')}</span><span>{t('checkout.pass.from', { time: ltr(hm(mins(session.time) - 15)) })}</span></footer>
      </article>{showNotice}
    </div><footer className="checkout-bottom-stack"><button className="plain" onClick={documentBack}><ArrowLeft size={14} aria-hidden="true"/> {t('checkout.pass.back')}</button></footer></section>

  const refundTotal = refunds.reduce((sum, item) => sum + item.amount, 0)
  const differenceRefunds = refunds.filter(item => item.kind === 'difference').reduce((sum, item) => sum + item.amount, 0)
  const paidTotal = balance.total + differenceRefunds
  return <section className="checkout-page invoice-page"><InvoiceRings/><span className="d1-watermark invoice" aria-hidden="true">D1</span><CheckHeader title={t('checkout.invoice.title')} back={documentBack} right={voided ? <Pin kind="caution">{t('checkout.invoice.cancelled')}</Pin> : <Pin kind="success">{t('checkout.invoice.paid')}</Pin>}/>
    <div className="checkout-content"><article className="invoice-paper"><header><div><h2>{t('app.name')}</h2><p>{t('checkout.invoice.venue')}</p></div><span><b>{t('checkout.invoice.sample')}</b><small>{ltr(invoiceId)}</small></span></header>
      <div className="invoice-customer"><div><small>{t('checkout.invoice.billed')}</small><strong>{player}</strong>{masked && <span>{masked}</span>}</div><div><small>{t('checkout.invoice.ref')}</small><strong>{ltr(reference)}</strong><span>{compactYear(first.date)}</span></div></div>
      <section><small>{t('checkout.invoice.service')}</small><h3>{sportTitle(booking.sport)} · {spaceOf(first, booking.sport)}</h3>{series ? <SessionList booking={booking}/> : <p>{t('checkout.invoice.single', { date: longDate(first.date), range: hours(first), minutes: t('unit.minutes', { count: first.duration }) })}</p>}</section>
      <MoneyRows balance={balance} sessions={booking.sessions}/><p className="invoice-paid">{t('checkout.invoice.paidLine', { method: methodLabel, amount: sar(paidTotal, true) })}</p>
      {changes.map(item => <p key={item.at + item.index} className="invoice-paid">{t('checkout.invoice.moved', { from: shortDate(item.from.date) + ' ' + ltr(item.from.time), to: shortDate(item.to.date) + ' ' + ltr(item.to.time) })}{item.diff > 0 ? t('checkout.invoice.additional', { amount: sar(item.diff, true) }) : ''}</p>)}
      {refunds.map(item => <p key={item.ref} className="invoice-paid">{t('checkout.invoice.refundLine', { kind: item.kind === 'difference' ? t('checkout.invoice.differenceRefund') : t('checkout.invoice.cancelRefund'), ref: ltr(item.ref), amount: sar(item.amount, true), status: item.status === 'processing' ? t('checkout.invoice.processing') : t('checkout.invoice.notDue') })}</p>)}
      {refundTotal > 0 && <p className="invoice-paid"><b>{t('checkout.invoice.net', { amount: sar(paidTotal - refundTotal, true) })}</b></p>}
      <footer><div><strong>{t('checkout.invoice.qrTitle')}</strong><p>{t('checkout.invoice.qrDetail')}</p></div><QR data={`DISTRICT1 DEMO INVOICE ${invoiceId} ${reference} ${englishSar(balance.total, true)}`} label={t('checkout.invoice.qr')}/></footer>
    </article><div className="invoice-actions"><button className="button primary" onClick={downloadInvoice}><Download size={16}/> {t('checkout.invoice.download')}</button><button className="button secondary" onClick={shareInvoice}><Share2 size={16}/> {t('checkout.invoice.share')}</button></div>
      {getLang() === 'ar' && <p className="helper muted invoice-note">{t('checkout.invoice.pdfNote')}</p>}{showNotice}<button className="button secondary" onClick={documentBack}>{t('checkout.invoice.back')}</button></div></section>
}
