import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Ban, Bell, CalendarDays, CalendarSync, CalendarX2, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, CircleX, Ellipsis, MapPin, QrCode, ReceiptText, RotateCcw, Share2, ShieldCheck, UserX, Wallet } from 'lucide-react'
import { isRtl, t, ltr } from './i18n'
import { ArenaNav, CourtDrawing } from './sports.jsx'
import { Calendar } from './booking.jsx'
import { downloadCalendar, shareBooking } from './checkout.jsx'
import { MARK_PATH } from './assets/brand'
import {
  DEMO_TODAY, activeIndices, addDays, applyCancellation, applyReschedule, businessDaysAfter, cancellations, category, find, hoursBefore,
  paidTotal, refundPercent, rescheduleRate, sortKey, takenByAnother, totalOf, upcomingEntries, upcomingIndices, vatSplit,
} from './domain'
import { PHOTOS as photos, PADEL_COURTS, sessionOptions } from './domain/venue'
import { compactDate, compactYear, dayMonth, hm, hours, longDate, mins, monthYear, sar, shortDate, timeRange, weekdayShort } from './domain/format'
import { courtLabel, gameTitle, gateOf, methodName, minutes, padelCourtName, spaceLine, spaceOf, spaceShort, sportTitle } from './ui/labels'
import { mapsUrl, openExternal } from './platform'
import './games.css'

export const gamesRoutes = ['my-games', 'booking-details', 'reschedule-booking', 'review-changes', 'booking-rescheduled', 'review-cancellation', 'booking-cancelled']

const markPath = MARK_PATH
const stampLabel = stamp => compactDate(stamp.slice(0, 10)) + ' · ' + ltr(stamp.slice(11, 16))
const tabs = ['upcoming', 'completed', 'cancelled']
const reasons = [['Change of plans', CalendarX2], ['Incorrect booking', CalendarSync], ['Unable to attend', UserX], ['Other', Ellipsis]]
const gameName = (booking, session) => gameTitle(booking.sport, session)
const line = (booking, session) => spaceLine(session, booking.sport)

/* ---------- Shared artwork ---------- */
function Brackets({ muted = false }) {
  return <span className={'games-brackets' + (muted ? ' muted' : '')} aria-hidden="true"><svg viewBox="0 0 18 18"><path d="M1 12V1H12"/></svg><svg viewBox="0 0 18 18"><path d="M6 1H17V12"/></svg></span>
}
function Perforation({ tone = 'olive' }) {
  return <div className={'games-perforation ' + tone} aria-hidden="true"><span/><i/><span/></div>
}
function Symbol({ className = '', tone = 'tonal' }) {
  return <svg className={'games-symbol ' + tone + ' ' + className} viewBox="0 0 32 32" aria-hidden="true"><path d={markPath}/><ellipse cx="14.6" cy="9.4" rx="2.6" ry="1.7" transform="rotate(-38 14.6 9.4)"/></svg>
}
function CourtBackdrop({ variant = 'padel' }) {
  return <svg className="games-backdrop" viewBox="0 0 350 180" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs><pattern id={'games-grain-' + variant} width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".5" fill="#C5FF41" opacity=".06"/></pattern></defs>
    <rect width="350" height="180" fill={`url(#games-grain-${variant})`}/>
    <rect x="190" y="16" width="150" height="148" rx="3" stroke="#6A7F36" strokeOpacity=".28" strokeWidth=".9" fill="none"/>
    <line x1="190" y1="90" x2="340" y2="90" stroke="#C5FF41" strokeOpacity=".16" strokeDasharray="3 3"/>
    <line x1="238" y1="16" x2="238" y2="164" stroke="#6A7F36" strokeOpacity=".22" strokeWidth=".8"/>
  </svg>
}
function ItemBackdrop({ sport }) {
  return <svg className="games-item-art" viewBox="0 0 160 96" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" fill="none">
    {sport === 'football' ? <>
      <line x1="98" y1="0" x2="98" y2="96" stroke="#6A7F36" strokeOpacity=".22"/><circle cx="98" cy="48" r="28" stroke="#6A7F36" strokeOpacity=".24"/>
      <circle cx="98" cy="48" r="3.5" stroke="#C5FF41" strokeOpacity=".24"/><path d="M54 78C76 58 106 38 144 26" stroke="#C5FF41" strokeOpacity=".16" strokeDasharray="3 3"/>
      <rect x="128" y="20" width="32" height="56" stroke="#6A7F36" strokeOpacity=".18" strokeWidth=".9"/>
    </> : sport === 'badminton' ? <>
      <rect x="52" y="10" width="100" height="76" stroke="#6A7F36" strokeOpacity=".22"/><line x1="52" y1="22" x2="152" y2="22" stroke="#6A7F36" strokeOpacity=".18"/>
      <line x1="52" y1="74" x2="152" y2="74" stroke="#6A7F36" strokeOpacity=".18"/><line x1="102" y1="10" x2="102" y2="86" stroke="#C5FF41" strokeOpacity=".22" strokeDasharray="2 3"/>
      <path d="M44 66C74 20 112 18 144 54" stroke="#C5FF41" strokeOpacity=".18" strokeDasharray="3 3"/>
    </> : <>
      <rect x="40" y="-8" width="112" height="112" rx="3" stroke="#6A7F36" strokeOpacity=".22"/><line x1="40" y1="48" x2="152" y2="48" stroke="#C5FF41" strokeOpacity=".2" strokeDasharray="3 3"/>
      <line x1="96" y1="14" x2="96" y2="82" stroke="#6A7F36" strokeOpacity=".22"/><line x1="40" y1="14" x2="152" y2="14" stroke="#6A7F36" strokeOpacity=".18"/><line x1="40" y1="82" x2="152" y2="82" stroke="#6A7F36" strokeOpacity=".18"/>
    </>}
  </svg>
}
function SportGlyph({ sport }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C5FF41" aria-hidden="true">
    {sport === 'football' ? <>
      <circle cx="12" cy="12" r="9" strokeWidth="1.5"/><path d="M12 7.5L15.8 10.3L14.3 14.8H9.7L8.2 10.3L12 7.5Z" strokeWidth="1.3" strokeLinejoin="round"/>
      <path d="M12 3V7.5M20.5 9.2L15.8 10.3M17.3 19.3L14.3 14.8M6.7 19.3L9.7 14.8M3.5 9.2L8.2 10.3" strokeOpacity=".7" strokeWidth="1.2"/>
    </> : sport === 'badminton' ? <>
      <path d="M6 18L14.5 9.5" strokeWidth="1.5" strokeLinecap="round"/><circle cx="5.5" cy="18.5" r="2.2" strokeWidth="1.5"/>
      <path d="M10.5 11.5L17 4L20 7L12.5 13.5" strokeWidth="1.4" strokeLinejoin="round"/><path d="M13 8.5L18.5 5.5" strokeOpacity=".7" strokeWidth="1.2"/>
    </> : <>
      <ellipse cx="10" cy="9" rx="5.6" ry="6.4" strokeWidth="1.5"/><path d="M13.6 13.6L19.5 20" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="18.5" cy="6" r="1.8" strokeWidth="1.3"/><path d="M7.5 6.5h.01M10 6.5h.01M12.5 6.5h.01M7.5 9h.01M10 9h.01M12.5 9h.01M8.5 11.5h.01M11.5 11.5h.01" strokeWidth="1.6" strokeLinecap="round"/>
    </>}
  </svg>
}
function Pill({ tone = 'lime', dot = true, children }) {
  return <span className={'games-pill ' + tone}>{dot && <i aria-hidden="true"/>}{children}</span>
}
function Header({ title, detail, back, backLabel = t('action.back'), right, ruled = true }) {
  return <header className={'games-header' + (ruled ? ' ruled' : '')}>
    {back && <button className="icon-button games-back" aria-label={backLabel} onClick={back}><ArrowLeft size={19}/></button>}
    <div><h1>{title}</h1>{detail && <p className="games-mono">{detail}</p>}</div>{right}
  </header>
}
function EmptyArt() {
  return <svg className="games-empty-art" viewBox="0 0 160 112" fill="none" aria-hidden="true">
    <rect x="16" y="14" width="128" height="84" rx="4" stroke="#6A7F36" strokeOpacity=".55" strokeWidth="1.2"/>
    <line x1="80" y1="14" x2="80" y2="98" stroke="#6A7F36" strokeOpacity=".45" strokeDasharray="3 3"/>
    <circle cx="80" cy="56" r="18" stroke="#6A7F36" strokeOpacity=".4"/>
    <path d="M10 24V8H26" stroke="#C5FF41" strokeOpacity=".5" strokeWidth="1.2"/><path d="M134 104H150V88" stroke="#C5FF41" strokeOpacity=".5" strokeWidth="1.2"/>
  </svg>
}
function Empty({ title, detail, action, onAction }) {
  return <section className="games-empty" aria-label={title}><EmptyArt/><div><h2>{title}</h2><p className="muted">{detail}</p></div>
    {action && <button className="button primary" onClick={onAction}>{action}</button>}</section>
}
function Missing({ go, screen = t('details.title'), title = t('games.missing.title'), detail = t('games.missing.detail'), back = 'my-games', action = t('games.missing.action') }) {
  return <section className="games-page"><Header title={screen} back={() => go(back)} backLabel={action}/>
    <div className="games-main"><Empty title={title} detail={detail} action={action} onAction={() => go(back)}/></div></section>
}
function ConfirmArt({ kind }) {
  const lime = kind === 'reschedule'
  return <svg className="games-confirm-art" viewBox="0 0 176 144" fill="none" aria-hidden="true">
    <defs><radialGradient id={'games-ambient-' + kind} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#173A2A" stopOpacity=".85"/><stop offset="60%" stopColor="#0F2417" stopOpacity=".32"/><stop offset="100%" stopColor="#0B0D0E" stopOpacity="0"/></radialGradient></defs>
    <circle cx="88" cy="72" r="68" fill={`url(#games-ambient-${kind})`}/><circle cx="88" cy="72" r="56" stroke="#2A381D"/>
    <path d="M24 50A66 66 0 0 1 136 26" stroke="#6A7F36" strokeOpacity=".5" strokeDasharray="3 4"/>{!lime && <circle cx="136" cy="26" r="2.4" fill="#34D399"/>}
    <path d="M152 94A66 66 0 0 1 40 118" stroke="#6A7F36" strokeOpacity=".45" strokeDasharray="3 4"/>
    <path d="M88 10v5M88 129v5M26 72h5M145 72h5" stroke="#6A7F36" strokeOpacity=".6"/>
    <g transform="translate(60 22) scale(1.95)"><path d={markPath} fill="#173A2A" fillOpacity=".9" stroke="#6A7F36" strokeOpacity=".55" strokeWidth=".38"/><ellipse cx="14.6" cy="9.4" rx="2.6" ry="1.7" transform="rotate(-38 14.6 9.4)" fill={lime ? '#C5FF41' : '#34D399'} fillOpacity=".5"/></g>
    {lime ? <>
      <rect x="38" y="52" width="40" height="38" rx="6" fill="#111416" stroke="#6A7F36" strokeOpacity=".7" strokeWidth="1.2"/><path d="M38 63h40" stroke="#6A7F36" strokeOpacity=".45"/>
      <path d="M48 48v7M68 48v7" stroke="#6A7F36" strokeOpacity=".7" strokeWidth="1.2" strokeLinecap="round"/><path d="M49 74h18" stroke="#92989E" strokeOpacity=".45" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M58 42C74 24 102 24 118 42" stroke="#C5FF41" strokeOpacity=".9" strokeWidth="1.3" strokeDasharray="3 3"/><path d="M114 42L119 43L118 38" stroke="#C5FF41" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="84" y="54" width="48" height="46" rx="7" fill="#0F2417" stroke="#C5FF41" strokeWidth="1.6"/><path d="M84 67h48" stroke="#6A7F36"/>
      <path d="M97 49v8M119 49v8" stroke="#C5FF41" strokeWidth="1.5" strokeLinecap="round"/><path className="games-check-draw" d="M99 83L105 89L118 76" stroke="#C5FF41" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
    </> : <>
      <rect x="62" y="48" width="52" height="48" rx="7" fill="#111416" stroke="#34D399" strokeOpacity=".85" strokeWidth="1.5"/><path d="M62 61h52" stroke="#2F3132" strokeWidth="1.2"/>
      <path d="M75 43v8M101 43v8" stroke="#92989E" strokeWidth="1.5" strokeLinecap="round"/><path d="M78 78L84.5 84.5L98 71" stroke="#34D399" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
    </>}
  </svg>
}
function PadelCourtArt({ selected, index }) {
  const id = 'games-floor-' + index
  return <svg className="games-court-art" viewBox="0 0 104 136" fill="none" aria-hidden="true">
    {selected && <defs><pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".45" fill="#C5FF41" opacity=".08"/></pattern></defs>}
    <rect x="4" y="4" width="96" height="128" rx="4" fill={selected ? '#0F2417' : '#111416'} stroke={selected ? '#C5FF41' : '#6A7F36'} strokeOpacity={selected ? 1 : .75} strokeWidth={selected ? 1.5 : 1.2}/>
    {selected && <rect x="4" y="4" width="96" height="128" rx="4" fill={`url(#${id})`}/>}
    <line x1="4" y1="68" x2="100" y2="68" stroke={selected ? '#F5F5F5' : '#92989E'} strokeWidth="1.4" strokeDasharray="3 2"/>
    {selected && <path d="M4 65h96M4 71h96" stroke="#6A7F36" strokeOpacity=".45" strokeWidth=".6"/>}
    <path d="M4 28h96M4 108h96M52 28v80" stroke="#6A7F36" strokeOpacity={selected ? 1 : .55}/>
    {selected && <path d="M9 14V9H14M90 9H95V14M9 122V127H14M90 127H95V122" stroke="#C5FF41" strokeOpacity=".7"/>}
  </svg>
}


/* ---------- 32 · My Games ---------- */
function MyGames({ store, setStore, go, onOpen, openDoc, select, unread }) {
  const tab = store.tab || 'upcoming'
  const tabRefs = useRef([])
  const setTab = value => setStore(old => ({ ...old, tab: value }))
  const upcoming = upcomingEntries(store.bookings)
  const completed = store.bookings.filter(item => category(item) === 'completed').sort((a, b) => sortKey(b.sessions.at(-1)).localeCompare(sortKey(a.sessions.at(-1))))
  const cancelled = store.bookings.filter(item => cancellations(item).length).sort((a, b) => cancellations(b).at(-1).at.localeCompare(cancellations(a).at(-1).at))
  const [next, ...later] = upcoming
  const [notice, setNotice] = useState('')
  const weekOf = next && later.every(item => item.session.date <= addDays(next.session.date, 6))
  const rtl = isRtl()
  const onKey = event => {
    const current = tabs.indexOf(tab)
    const move = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key]
    const target = move ? (current + move + tabs.length) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1
    if (target < 0) return
    event.preventDefault(); setTab(tabs[target]); tabRefs.current[target]?.focus()
  }
  const exportCalendar = () => {
    if (!upcoming.length) { setNotice(t('games.noUpcomingCal')); return }
    downloadCalendar(upcoming.map(({ booking }) => booking), 'District1-My-Games')
    setNotice(t('games.calendarDone'))
  }
  const index = tabs.indexOf(tab)
  return <section className="games-page arena-page games-list-page">
    <header className="games-top">
      <div><h1>{t('games.title')}</h1><p className="muted">{t('app.place')}</p></div>
      <div className="games-top-actions">
        <button className="icon-button" aria-label={t('games.calendar')} onClick={exportCalendar}><CalendarDays size={18}/></button>
        <button className="icon-button notification-control" aria-label={t('games.notifications')} onClick={() => onOpen('notifications')}><Bell size={18}/>{unread > 0 && <i className="notification-dot" aria-hidden="true"/>}</button>
      </div>
    </header>
    <div className="games-tabs" role="tablist" aria-label={t('games.filter')} onKeyDown={onKey}>
      <span className="games-tab-indicator" style={{ transform: `translateX(${(rtl ? -1 : 1) * index * 100}%)` }} aria-hidden="true"><i/></span>
      {tabs.map((key, i) => <button key={key} ref={el => { tabRefs.current[i] = el }} id={'games-tab-' + key} role="tab" aria-selected={tab === key} aria-controls={'games-panel-' + key} tabIndex={tab === key ? 0 : -1} onClick={() => setTab(key)}>{t('games.tab.' + key)}</button>)}
    </div>
    {notice && <p className="checkout-notice games-notice" role="status">{notice}</p>}
    <div className="games-panel" role="tabpanel" id={'games-panel-' + tab} aria-labelledby={'games-tab-' + tab}>
      {tab === 'upcoming' && (next ? <>
        <section className="games-next" aria-label={t('games.nextLabel')}>
          <div className="games-row"><span className="games-eyebrow">{t('games.nextUp', { gate: gateOf(next.booking.sport) })}</span><span className="games-mono muted">{ltr(next.booking.reference)}</span></div>
          <article className="games-credential">
            <div className="games-photo"><img src={photos[next.booking.sport]} alt=""/><span className="games-photo-shade"/><Brackets/>
              <div className="games-photo-bar"><Pill>{next.booking.changes.length ? t('games.statusRescheduled') : t('status.confirmed')}</Pill><span className="games-caps">{t('app.venue')}</span></div></div>
            <div className="games-credential-body"><CourtBackdrop variant="next"/><Symbol className="games-symbol-large"/>
              <div className="games-split"><div>
                <p className="games-eyebrow">{dayMonth(next.session.date)}</p>
                <h2>{gameName(next.booking, next.session)}</h2>
                <p className="games-sub">{line(next.booking, next.session)} · {minutes(next.session.duration)}{next.booking.sessions.length > 1 ? ' · ' + t('games.sessionOf', { n: next.index + 1, total: next.booking.sessions.length }) : ''}</p>
              </div><div className="games-kickoff"><small>{t('games.kickoff')}</small><b className="games-mono">{hours(next.session)}</b></div></div>
            </div>
            <Perforation/>
            <div className="games-actions-2"><button className="button primary" onClick={() => openDoc(next.booking.reference, next.index, 'entry-pass')}><QrCode size={17}/> {t('games.pass')}</button>
              <button className="button secondary" onClick={() => select(next.booking.reference, next.index, 'booking-details')}>{t('games.details')}</button></div>
          </article>
        </section>
        {later.length > 0 && <section className="games-later" aria-label={weekOf ? t('games.laterWeek') : t('games.comingUp')}>
          <div className="games-row"><h2>{weekOf ? t('games.laterWeek') : t('games.comingUp')}</h2><span className="muted games-small">{t('games.bookings', { count: later.length })}</span></div>
          {later.map(({ booking, session, index: i }) => <button key={booking.reference} className="games-item" onClick={() => select(booking.reference, i, 'booking-details')}
            aria-label={t('games.itemLabel', { title: gameName(booking, session), date: shortDate(session.date), time: ltr(session.time), ref: ltr(booking.reference) })}>
            <ItemBackdrop sport={booking.sport}/><span className="games-glyph"><SportGlyph sport={booking.sport}/></span>
            <span className="games-item-text"><span className="games-item-meta"><span>{shortDate(session.date)}</span><b className="games-mono">{ltr(session.time)}</b>{booking.sessions.length > 1 && <span className="games-tag">{t('games.weeklyLeft', { count: upcomingIndices(booking).length })}</span>}</span>
              <strong>{gameName(booking, session)}</strong><span className="games-mono muted">{ltr(booking.reference)} · {gateOf(booking.sport)}</span></span>
            <ChevronRight className="games-chevron" size={18}/></button>)}
        </section>}
      </> : <Empty title={t('games.emptyUpcoming.title')} detail={t('games.emptyUpcoming.detail')} action={t('action.bookGame')} onAction={() => go('sports')}/>)}

      {tab === 'completed' && (completed.length ? <div className="games-stack">{completed.map(booking => {
        const last = booking.sessions.at(-1)
        return <article key={booking.reference} className="games-card"><svg className="games-card-corner" viewBox="0 0 112 112" fill="none" aria-hidden="true"><rect x="28" y="-8" width="92" height="84" stroke="#6A7F36" strokeOpacity=".16"/><line x1="28" y1="34" x2="120" y2="34" stroke="#6A7F36" strokeOpacity=".16" strokeDasharray="3 3"/></svg>
          <div className="games-card-top"><div><span className="muted games-small">{shortDate(last.date)} · {hours(last)}</span><h2>{gameName(booking, last)}</h2><p className="muted games-small">{t('games.paid', { amount: sar(paidTotal(booking)), method: methodName(booking.method) })}</p></div><Pill tone="success" dot={false}>{t('status.completed')}</Pill></div>
          <div className="games-actions-2 ruled"><button className="button secondary" onClick={() => openDoc(booking.reference, booking.sessions.length - 1, 'invoice')}><ReceiptText size={16}/> {t('games.receipt')}</button><button className="button primary" onClick={() => go(booking.sport)}>{t('action.bookAgain')}</button></div>
        </article>
      })}</div> : <Empty title={t('games.emptyCompleted.title')} detail={t('games.emptyCompleted.detail')} action={t('action.bookGame')} onAction={() => go('sports')}/>)}

      {tab === 'cancelled' && (cancelled.length ? <div className="games-stack">{cancelled.map(booking => {
        const refund = cancellations(booking).at(-1)
        const session = booking.sessions[refund.indices[0]]
        const partial = activeIndices(booking).length > 0
        return <article key={booking.reference} className="games-card">
          <div className="games-card-top"><div><span className="muted games-small">{shortDate(session.date)} · {hours(session)}{refund.indices.length > 1 ? ' · ' + t('games.more', { count: refund.indices.length - 1 }) : ''}</span><h2>{gameName(booking, session)}</h2>
            <p className="games-mono muted">{t('games.ref', { ref: ltr(booking.reference) })} · {partial ? t('games.partial', { count: refund.indices.length, total: booking.sessions.length }) : refund.percent === 100 ? t('games.fullRefund') : refund.amount ? t('games.percentRefund', { percent: refund.percent }) : t('games.noRefund')}</p></div>
            <Pill tone={refund.status === 'processing' ? 'warning' : 'muted'} dot={false}>{refund.status === 'processing' ? t('games.refundProcessing') : t('games.noRefundPill')}</Pill></div>
          <div className="games-card-foot"><span className="games-mono">{t('games.toMethod', { amount: sar(refund.amount), method: methodName(booking.method) })}</span><button className="text-link games-link" onClick={() => select(booking.reference, refund.indices[0], 'booking-cancelled')}>{t('games.cancelDetails')}</button></div>
        </article>
      })}</div> : <Empty title={t('games.emptyCancelled.title')} detail={t('games.emptyCancelled.detail')}/>)}
    </div>
    <ArenaNav page="my-games" go={go}/>
  </section>
}

/* ---------- 33 · Booking Details ---------- */
function BookingDetails({ store, booking, index, go, setStore, openDoc, select }) {
  const session = booking.sessions[index]
  const cancelled = session.status === 'cancelled'
  const past = !cancelled && session.date < DEMO_TODAY
  const series = booking.sessions.length > 1
  const total = paidTotal(booking)
  const { net, vat } = vatSplit(total)
  const change = booking.changes.filter(item => item.index === index).at(-1)
  const refunds = booking.refunds
  const [notice, setNotice] = useState('')
  const gate = gateOf(booking.sport)
  const opens = ltr(hm(mins(session.time) - 15))
  const back = () => go(store.selected?.back || (['home', 'notifications', 'help', 'payments', 'membership-usage'].includes(history.state?.from) ? history.state.from : 'my-games'))
  const share = async () => setNotice(await shareBooking(t('details.shareTitle'), booking, booking.sessions.filter(item => item.status !== 'cancelled')))
  const calendar = () => {
    const active = booking.sessions.filter(item => item.status !== 'cancelled' && item.date >= DEMO_TODAY)
    if (!active.length) { setNotice(t('details.noCalendar')); return }
    downloadCalendar([{ ...booking, sessions: active }], booking.reference); setNotice(t('details.calendarDone'))
  }
  const status = cancelled ? t('details.status.cancelled') : past ? t('details.status.completed') : t('details.status.open', { state: change ? t('status.rescheduled') : t('status.confirmed'), gate, time: opens })
  const standard = booking.sessions.reduce((sum, item) => sum + (item.standard ?? item.amount), 0)
  const off = Math.round((standard - totalOf(booking.sessions)) * 100) / 100
  const memberCount = booking.sessions.filter(item => item.memberCycle).length
  return <section className="games-page">
    <Header title={t('details.title')} back={back} backLabel={t('details.back')} ruled={false}
      right={<button className="icon-button games-back" aria-label={t('details.share')} onClick={share}><Share2 size={17}/></button>}/>
    <div className="games-main">
      {series && <section className="games-session-picker" aria-label={t('details.sessions')}>
        <div className="games-row"><h2>{t('details.weekly')}</h2><span className="muted games-small">{t('details.active', { count: activeIndices(booking).length, total: booking.sessions.length })}</span></div>
        <div className="games-session-chips" role="group" aria-label={t('details.chooseSession')}>{booking.sessions.map((item, i) =>
          <button key={i} aria-pressed={i === index} onClick={() => setStore(old => ({ ...old, selected: { ref: booking.reference, index: i, back: old.selected?.back } }))}>
            <b>{compactDate(item.date)}</b><small>{item.status === 'cancelled' ? t('status.cancelled') : item.date < DEMO_TODAY ? t('details.played') : ltr(item.time)}</small></button>)}</div>
      </section>}
      <article className={'games-credential' + (cancelled ? ' is-void' : '')}>
        <div className="games-photo"><img src={photos[booking.sport]} alt={`${sportTitle(booking.sport)} ${spaceOf(session, booking.sport)}`}/><span className="games-photo-shade"/><Brackets muted={cancelled}/>
          <div className="games-photo-bar"><Pill tone={cancelled ? 'muted' : past ? 'success' : 'lime'}>{status}</Pill><span className="games-mono lime">{ltr(booking.reference)}</span></div></div>
        <div className="games-credential-body"><CourtBackdrop variant="details"/><Symbol className="games-symbol-medium" tone="embossed"/>
          <div className="games-venue"><span className="games-eyebrow">{t('app.place')}</span><h2>{sportTitle(booking.sport)}</h2><p className="games-sub">{line(booking, session)}{series ? ' · ' + t('games.sessionOf', { n: index + 1, total: booking.sessions.length }) : ''}</p></div>
          <div className="games-facts"><div><small>{t('details.dateTime')}</small><strong>{longDate(session.date)}</strong><b className="games-mono">{hours(session)}</b></div>
            <div><small>{t('details.duration')}</small><strong className="games-light">{t('unit.minutes', { count: session.duration })}</strong></div></div>
        </div>
        <Perforation/>
        <div className="games-credential-action">{cancelled
          ? <button className="button secondary games-void-button" onClick={() => go('booking-cancelled')}><Ban size={17}/> {t('details.voidButton')}</button>
          : past ? <button className="button secondary" onClick={() => openDoc(booking.reference, index, 'invoice')}><ReceiptText size={17}/> {t('games.receipt')}</button>
          : <button className="button primary" onClick={() => openDoc(booking.reference, index, 'entry-pass')}><QrCode size={18}/> {t('details.viewPass')}</button>}</div>
      </article>
      {change && <p className="games-change-note"><CalendarSync size={15}/> {t('details.moved', { date: shortDate(change.from.date), time: hours(change.from), at: stampLabel(change.at) })}</p>}

      <section className="games-quick" aria-label={t('details.quick')}>
        <button onClick={calendar}><CalendarDays size={20}/><span>{t('details.calendar')}</span></button>
        <button onClick={share}><Share2 size={20}/><span>{t('details.shareBooking')}</span></button>
        <button onClick={() => openExternal(mapsUrl('District 1 Jubail'))}><MapPin size={20}/><span>{t('details.directions')}</span></button>
        <button onClick={() => openDoc(booking.reference, index, 'invoice')}><ReceiptText size={20}/><span>{t('details.invoice')}</span></button>
      </section>
      {notice && <p className="checkout-notice" role="status">{notice}</p>}

      <section className="games-editorial" aria-label={t('details.payment')}><details open>
        <summary><div><small className="games-caps muted">{t('details.summary')}</small><span><strong className="games-amount">{sar(total)}</strong><span className="muted"> · {methodName(booking.method)}</span></span></div><ChevronDown className="games-rotate" size={20}/></summary>
        <dl className="games-ledger">
          {series && <div><dt>{t('details.weeklySessions', { count: booking.sessions.length })}</dt><dd>{sar(total)}</dd></div>}
          {off > 0 && <><div><dt>{t('details.standard')}</dt><dd>{sar(standard, true)}</dd></div><div><dt>{t('details.member')}<small>{t('details.memberUsed', { count: memberCount })}</small></dt><dd className="lime">−{sar(off, true)}</dd></div></>}
          <div><dt>{t('details.net')}</dt><dd>{sar(net, true)}</dd></div><div><dt>{t('details.vat')}</dt><dd>{sar(vat, true)}</dd></div>
          <div className="games-ledger-total"><dt>{t('details.total')}</dt><dd className="lime">{sar(total)}</dd></div>
          {refunds.map(item => <div key={item.ref}><dt>{item.kind === 'difference' ? t('details.differenceRefund') : t('details.cancelRefund')} · {ltr(item.ref)}<small>{item.status === 'processing' ? t('details.refundProcessing') : t('details.refundNone')}</small></dt><dd className="success">−{sar(item.amount)}</dd></div>)}
        </dl>
      </details></section>

      <section className="games-editorial" aria-label={t('details.policies')}><h2>{t('details.policies')}</h2>
        <details className="games-policy"><summary>{t('details.policyCancel')}<ChevronDown className="games-rotate" size={18}/></summary><p className="muted">{t('details.policyCancelBody')}</p></details>
        <details className="games-policy"><summary>{t('details.policyArrival')}<ChevronDown className="games-rotate" size={18}/></summary><p className="muted">{t('details.policyArrivalBody', { time: opens, gate })}</p></details>
      </section>

      {!cancelled && !past ? <section className="games-manage" aria-label={t('details.manage')}>
        <button className="button secondary" onClick={() => select(booking.reference, index, 'reschedule-booking')}><CalendarSync size={18} className="lime"/> {series ? t('details.rescheduleSession') : t('details.reschedule')}</button>
        <div><button className="games-danger-link" onClick={() => select(booking.reference, index, 'review-cancellation')}><CircleX size={16}/> {series ? t('details.cancelSeries') : t('details.cancel')}</button></div>
      </section> : <section className="games-manage"><button className="button primary" onClick={() => go(booking.sport)}><RotateCcw size={16}/> {t('action.bookAgain')}</button></section>}
    </div>
  </section>
}

/* ---------- 34 · Reschedule ---------- */
function proposalFor(store, booking, index) {
  const current = booking.sessions[index]
  const base = { ref: booking.reference, index, date: current.date, time: current.time, court: current.court, duration: current.duration, format: current.format, zone: current.zone }
  for (let n = 1; n <= 7; n++) {
    const date = addDays(current.date, n)
    const option = sessionOptions({ ...base, sport: booking.sport, date }).find(item => item.time === current.time)
    if (option?.status === 'Available' && !takenByAnother(store.bookings, booking.reference, index, booking.sport, { ...base, date })) return { ...base, date }
  }
  return base
}
function optionsFor(store, booking, index, draft) {
  const current = booking.sessions[index]
  return sessionOptions({ ...draft, sport: booking.sport }).map(option => {
    const priced = rescheduleRate(store, booking, index, draft.date, option.rate)
    option = { ...option, rate: priced.rate, standard: priced.standard, memberCycle: priced.memberCycle }
    const isCurrent = draft.date === current.date && option.time === current.time && draft.court === current.court && draft.duration === current.duration
    const taken = option.status === 'Available' && takenByAnother(store.bookings, booking.reference, index, booking.sport, { ...draft, time: option.time })
    const early = option.status === 'Available' && hoursBefore({ date: draft.date, time: option.time }) < 12
    return { ...option, current: isCurrent, status: taken ? 'Booked' : early ? 'Too soon' : option.status }
  })
}
function Reschedule({ store, setStore, booking, index, go }) {
  const current = booking.sessions[index]
  const matching = store.change?.ref === booking.reference && store.change.index === index
  const draft = matching ? store.change : proposalFor(store, booking, index)
  const [calendar, setCalendar] = useState(false)
  const [allTimes, setAllTimes] = useState(() => mins(draft.time || '19:00') < 1080)
  const [anchor, setAnchor] = useState(() => draft.date < addDays('2026-12-19', 5) ? '2026-12-19' : draft.date)
  useEffect(() => { if (!matching) setStore(old => ({ ...old, change: draft })) }, [matching])
  const update = values => setStore(old => ({ ...old, change: { ...draft, ...values } }))
  const options = optionsFor(store, booking, index, draft)
  const chosen = options.find(item => item.time === draft.time)
  const changed = !chosen?.current
  const ready = chosen && chosen.status === 'Available' && changed
  const diff = chosen ? Math.round((chosen.rate - current.amount) * 100) / 100 : 0
  const football = booking.sport === 'football'
  const pickDate = date => { update({ date }); if (date < anchor || date > addDays(anchor, 4)) setAnchor(date) }
  const evening = options.filter(item => mins(item.time) >= 1080)
  const visible = allTimes || football ? options : evening
  if (hoursBefore(current) < 12) return <Missing go={go} back="booking-details" action={t('resched.back')} screen={t('resched.title')} title={t('resched.unavailable')} detail={t('resched.tooLate')}/>
  return <section className="games-page">
    <Header title={t('resched.title')} detail={t('games.ref', { ref: ltr(booking.reference) })} back={() => go('booking-details')} backLabel={t('resched.back')} right={<span className="games-badge">{t('resched.free')}</span>}/>
    <div className="games-main with-bar">
      <section className="games-current" aria-label={t('resched.current')}><svg className="games-current-art" viewBox="0 0 128 64" preserveAspectRatio="xMaxYMid slice" fill="none" aria-hidden="true"><rect x="44" y="-8" width="88" height="80" stroke="#6A7F36" strokeOpacity=".28" strokeWidth=".9"/><line x1="44" y1="32" x2="132" y2="32" stroke="#C5FF41" strokeOpacity=".16" strokeDasharray="3 3"/></svg>
        <div><span className="games-eyebrow">{t('resched.current')}</span><h2>{gameName(booking, current)}</h2><p>{shortDate(current.date)} · {hours(current)}</p></div><span className="games-mono">{sar(current.amount)}</span></section>

      <section aria-label={t('resched.newDate')} className="games-block">
        <div className="games-row"><h2>{monthYear(anchor)}</h2>
          <button className="games-text-button" onClick={() => setCalendar(true)}><CalendarDays size={16}/> {t('resched.fullCalendar')}</button></div>
        <div className="games-dates">
          <button className="games-date-arrow" aria-label={t('resched.earlier')} disabled={anchor <= '2026-12-19'} onClick={() => setAnchor(addDays(anchor, -5) < '2026-12-19' ? '2026-12-19' : addDays(anchor, -5))}><ChevronLeft size={16}/></button>
          {Array.from({ length: 5 }, (_, i) => addDays(anchor, i)).map(date => <button key={date} aria-pressed={draft.date === date} aria-label={date === current.date ? t('resched.currentDate', { date: longDate(date) }) : longDate(date)} onClick={() => pickDate(date)}>
            <small>{weekdayShort(date)}</small><strong>{Number(date.slice(8))}</strong>{date === current.date && <i aria-hidden="true"/>}</button>)}
          <button className="games-date-arrow" aria-label={t('resched.later')} onClick={() => setAnchor(addDays(anchor, 5))}><ChevronRight size={16}/></button>
        </div>
      </section>

      {booking.sport === 'padel' ? <section className="games-map" aria-label={t('resched.selectCourt')}>
        <div className="games-row"><div><h2>{t('resched.padelMap')}</h2><span className="muted games-small">{t('resched.padelNote')}</span></div><span className="games-mono lime">{gateOf('padel')}</span></div>
        <div className="games-map-grid">{PADEL_COURTS.map((_, court) => <button key={court} className="games-court" aria-pressed={draft.court === court} aria-label={`${courtLabel(court)} · ${padelCourtName(court)}`} onClick={() => update({ court })}>
          <span className="games-court-top"><b>{String(court + 1).padStart(2, '0')}</b><span className="games-court-tag">{draft.court === court ? t('resched.selected') : current.court === court ? t('resched.current2') : t('resched.available')}</span></span>
          <PadelCourtArt selected={draft.court === court} index={court}/><small>{padelCourtName(court)}</small></button>)}</div>
      </section> : booking.sport === 'badminton' ? <section className="games-map" aria-label={t('resched.selectCourt')}>
        <div className="games-row"><div><h2>{t('resched.hallMap')}</h2><span className="muted games-small">{t('resched.hallNote')}</span></div><span className="games-mono lime">{gateOf('badminton')}</span></div>
        <div className="games-map-grid three">{[0, 1, 2].map(court => <button key={court} className="games-court" disabled={court === 2} aria-pressed={draft.court === court} aria-label={courtLabel(court) + (court === 2 ? ' · ' + t('resched.maintenance') : '')} onClick={() => update({ court })}>
          <span className="games-court-top"><b>{String(court + 1).padStart(2, '0')}</b><span className="games-court-tag">{court === 2 ? t('resched.maint') : draft.court === court ? t('resched.selected') : t('resched.open')}</span></span>
          <CourtDrawing sport="badminton"/></button>)}</div>
      </section> : <section className="games-map" aria-label={t('resched.pitch', { space: spaceOf(current, 'football') })}>
        <div className="games-row"><div><h2>{t('resched.pitch', { space: spaceOf(current, 'football') })}</h2><span className="muted games-small">{t('resched.pitchNote', { gate: gateOf('football') })}</span></div></div>
        <p className="muted games-small">{t('resched.pitchHelp')}</p>
      </section>}

      <section aria-label={t('resched.duration')} className="games-block">
        <div className="games-row"><h2>{t('resched.duration')}</h2><span className="muted games-small">{t('resched.original', { minutes: minutes(current.duration) })}</span></div>
        <div className="games-segment" role="group" aria-label={t('resched.sessionDuration')}>{[60, 90].map(value => <button key={value} aria-pressed={draft.duration === value} onClick={() => update({ duration: value })}>{minutes(value)}</button>)}</div>
      </section>

      <section aria-label={t('resched.slotsLabel')} className="games-block">
        <div className="games-row"><h2>{allTimes || football ? t('resched.allTimes') : t('resched.evening')}</h2><span className="muted games-small">{t('resched.versus', { amount: sar(current.amount) })}</span></div>
        <div className="games-slots">{visible.map(item => {
          const slotDiff = Math.round((item.rate - current.amount) * 100) / 100
          const open = item.status === 'Available'
          const label = item.current ? t('resched.currentBooking') : !open ? t('slot.' + item.status) : slotDiff === 0 ? t('resched.samePrice') : slotDiff > 0 ? t('resched.more', { amount: sar(slotDiff) }) : t('resched.less', { amount: sar(-slotDiff) })
          return <button key={item.time} className={!open ? 'is-off' : ''} disabled={!open} aria-pressed={draft.time === item.time} onClick={() => update({ time: item.time })}
            aria-label={t('resched.slotLabel', { range: timeRange(item.time, draft.duration), label })}>
            <span className="games-slot-top"><b className="games-mono">{timeRange(item.time, draft.duration)}</b>{draft.time === item.time && open ? <CircleCheck size={16}/> : !open && <Ban size={15}/>}</span>
            <small className={!open ? 'error-text' : item.current ? '' : slotDiff > 0 ? 'lime' : 'success'}>{label}</small></button>
        })}</div>
        {!football && <button className="games-text-button" onClick={() => setAllTimes(!allTimes)} aria-expanded={allTimes}>{allTimes ? t('resched.showEvening') : t('resched.showEarlier')}</button>}
        {!ready && <p className="muted games-small" role="status">{!chosen || chosen.status !== 'Available' ? t('resched.notAvailable') : t('resched.chooseNew')}</p>}
      </section>
    </div>
    <footer className="games-bar">
      <div><small>{shortDate(draft.date)} · {football ? spaceShort(current, 'football') : courtLabel(draft.court)} · {ltr(draft.time)}</small>
        <strong className={diff > 0 ? 'lime' : ''}>{diff > 0 ? `+${sar(diff)}` : diff < 0 ? t('resched.back2', { amount: sar(-diff) }) : t('resched.noExtra')} <span>({sar(chosen ? chosen.rate : current.amount)})</span></strong></div>
      <button className="button primary" disabled={!ready} onClick={() => go('review-changes')}>{t('resched.review')} <ArrowRight size={16}/></button>
    </footer>
    {calendar && <Calendar draft={{ sport: booking.sport, format: current.format, court: draft.court, duration: draft.duration, date: draft.date }} onClose={() => setCalendar(false)} onConfirm={date => { pickDate(date); setAnchor(date); setCalendar(false) }}/>}
  </section>
}

/* ---------- 35 · Review Changes ---------- */
function ReviewChanges({ store, setStore, booking, index, go }) {
  const current = booking.sessions[index]
  const draft = store.change?.ref === booking.reference && store.change.index === index ? store.change : null
  const option = draft && optionsFor(store, booking, index, draft).find(item => item.time === draft.time)
  if (!draft || !option || option.status !== 'Available' || option.current) return <Missing go={go} back="reschedule-booking" action={t('review.backShort')} screen={t('review.title')} title={t('review.missingTitle')} detail={t('review.missingDetail')}/>
  const diff = Math.round((option.rate - current.amount) * 100) / 100
  const nextSession = { ...current, ...draft, amount: option.rate }
  const method = methodName(booking.method)
  const confirm = () => { setStore(old => applyReschedule(old, draft, option.rate, { standard: option.standard, memberCycle: option.memberCycle })); go('booking-rescheduled', true) }
  const moved = dayMonth(draft.date)
  return <section className="games-page">
    <Header title={t('review.title')} detail={t('games.ref', { ref: ltr(booking.reference) })} back={() => go('reschedule-booking')} backLabel={t('review.back')}/>
    <div className="games-main with-bar roomy">
      <section className="games-compare" aria-label={t('review.comparison')}>
        <article className="games-previous"><div><span className="games-caps muted">{t('review.previous')}</span><p className="games-strike">{dayMonth(current.date)}</p><p className="muted games-small">{hours(current)} · {gameName(booking, current)}</p></div><span className="games-mono muted">{sar(current.amount)}</span></article>
        <svg className="games-transition" viewBox="0 0 160 40" fill="none" aria-hidden="true"><path d="M24 2C54 20 72 20 80 20C88 20 106 20 136 38" stroke="#6A7F36" strokeOpacity=".35" strokeDasharray="3 3"/><line x1="80" y1="0" x2="80" y2="40" stroke="#6A7F36" strokeOpacity=".55" strokeWidth="1.2"/><circle cx="80" cy="20" r="12" fill="#0F2417" stroke="#C5FF41" strokeWidth="1.3"/><path d="M80 15V25M80 25L76.5 21.5M80 25L83.5 21.5" stroke="#C5FF41" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        <article className="games-updated"><CourtBackdrop variant="review"/><div><span className="games-eyebrow">{t('review.updated')}</span><h2>{moved}</h2><p>{hours(nextSession)} · {gameName(booking, nextSession)}</p></div><span className="games-mono lime">{sar(option.rate)}</span></article>
      </section>
      <section className="games-editorial" aria-label={t('review.adjustment')}><h2>{t('review.adjustment')}</h2>
        <dl className="games-ledger"><div><dt>{t('review.previousPaid')}</dt><dd>{sar(current.amount)}</dd></div><div><dt>{t('review.newTotal')}</dt><dd>{sar(option.rate)}</dd></div>
          <div className="games-ledger-final"><dt><strong>{diff > 0 ? t('review.additional') : diff < 0 ? t('review.refund') : t('review.none')}</strong><small>{t('review.vatNote')}</small></dt><dd className={diff < 0 ? 'success' : 'lime'}>{diff > 0 ? '+' : diff < 0 ? '−' : ''}{sar(Math.abs(diff))}</dd></div></dl>
      </section>
      <section className="games-reassure" aria-label={t('review.policy')}><ShieldCheck size={18}/><p className="muted">{diff > 0 ? t('review.chargeNote', { date: moved, amount: sar(diff), method }) : diff < 0 ? t('review.refundNote', { date: moved, amount: sar(-diff), method }) : t('review.sameNote', { date: moved })} {t('review.stays')}</p></section>
    </div>
    <footer className="games-bar single"><button className="button primary" onClick={confirm}>{diff > 0 ? t('review.pay', { amount: sar(diff) }) : t('review.confirm')} <ArrowRight size={16}/></button></footer>
  </section>
}

/* ---------- 36 · Booking Rescheduled ---------- */
function Rescheduled({ store, go, openDoc, select }) {
  const last = store.lastChange
  const booking = last && find(store, last.ref)
  const [notice, setNotice] = useState('')
  if (!booking) return <Missing go={go} screen={t('title.booking-rescheduled')} title={t('done.missingTitle')} detail={t('done.missingDetail')}/>
  const session = booking.sessions[last.index]
  return <section className="games-page games-confirm">
    <div className="games-main">
      <section className="games-hero" aria-label={t('done.label')}><ConfirmArt kind="reschedule"/>
        <span className="games-eyebrow">{t('done.eyebrow')}</span><h1>{t('done.title')}</h1><p className="muted">{t('done.detail', { date: dayMonth(last.to.date) })}</p></section>
      <article className="games-ticket">
        <header><CourtBackdrop variant="resched"/><Pill>{session.status === 'cancelled' ? t('status.cancelled') : t('games.statusRescheduled')}</Pill><div><small className="games-caps">{t('done.ref')}</small><b className="games-mono lime">{ltr(booking.reference)}</b></div></header>
        <Perforation/>
        <div className="games-ticket-body"><div><h2>{sportTitle(booking.sport)}</h2><p className="muted">{line(booking, session)} · {gateOf(booking.sport)}</p></div>
          <div className="games-facts plain"><div><small>{t('done.updatedDate')}</small><strong className="lime">{longDate(last.to.date)}</strong></div><div><small>{t('done.time')}</small><b className="games-mono">{hours(last.to)}</b></div></div>
          <div className="games-ticket-foot"><span className="muted">{last.diff > 0 ? t('done.additional', { amount: sar(last.diff) }) : last.diff < 0 ? t('done.refund', { amount: sar(-last.diff) }) : t('done.none')}</span><b className="games-mono lime">{t('done.paid', { amount: sar(paidTotal(booking)) })}</b></div></div>
      </article>
      <section className="games-stack" aria-label={t('done.actions')}>
        <button className="button primary" onClick={() => select(booking.reference, last.index, 'booking-details')}>{t('done.view')}</button>
        <div className="games-tiles">
          <button onClick={() => openDoc(booking.reference, last.index, 'entry-pass')}><QrCode size={17}/> {t('done.pass')}</button>
          <button onClick={() => { downloadCalendar([{ ...booking, sessions: [session] }], booking.reference); setNotice(t('done.calendarDone')) }}><CalendarDays size={17}/> {t('done.calendar')}</button>
          <button onClick={() => openDoc(booking.reference, last.index, 'invoice')}><ReceiptText size={17}/> {t('done.invoice')}</button>
          <button onClick={() => go('my-games')}><CalendarDays size={17}/> {t('done.games')}</button>
        </div>
        {notice && <p className="checkout-notice" role="status">{notice}</p>}
      </section>
    </div>
  </section>
}

/* ---------- 37 · Review Cancellation ---------- */
function ReviewCancellation({ setStore, booking, index, go }) {
  const session = booking.sessions[index]
  const series = booking.sessions.length > 1
  const remaining = upcomingIndices(booking).filter(i => i >= index)
  const [scope, setScope] = useState('session')
  const [reason, setReason] = useState('Change of plans')
  const [submitted, setSubmitted] = useState(false)
  if (session.status === 'cancelled' || session.date < DEMO_TODAY) return <Missing go={go} back="booking-details" action={t('cancel.back')} screen={t('cancel.title')} title={t('cancel.unavailable')} detail={t('cancel.inactive')}/>
  const indices = scope === 'remaining' ? remaining : [index]
  const original = indices.reduce((sum, i) => sum + booking.sessions[i].amount, 0)
  const refund = indices.reduce((sum, i) => sum + booking.sessions[i].amount * refundPercent(booking.sessions[i]) / 100, 0)
  const fee = original - refund
  const full = fee === 0
  const confirm = () => { if (submitted) return; setSubmitted(true); setStore(old => applyCancellation(old, booking.reference, indices, reason)); go('booking-cancelled', true) }
  return <section className="games-page">
    <Header title={t('cancel.title')} detail={t('games.ref', { ref: ltr(booking.reference) })} back={() => go('booking-details')} backLabel={t('cancel.back')}
      right={<span className="games-badge neutral"><i aria-hidden="true" className={full ? 'ok' : 'warn'}/>{full ? t('cancel.free') : t('cancel.fee')}</span>}/>
    <div className="games-main">
      <article className="games-credential charcoal">
        <div className="games-photo short"><img src={photos[booking.sport]} alt={`${sportTitle(booking.sport)} ${spaceOf(session, booking.sport)}`}/><span className="games-photo-shade charcoal"/><Brackets/>
          <div className="games-photo-bar"><Pill>{t('cancel.confirmedGate', { gate: gateOf(booking.sport) })}</Pill><span className="games-mono lime">{ltr(booking.reference)}</span></div></div>
        <div className="games-credential-body tight"><CourtBackdrop variant="cancel"/><Symbol className="games-symbol-small" tone="embossed"/>
          <div className="games-split"><div><span className="games-eyebrow">{t('app.place')}</span><h2>{sportTitle(booking.sport)}</h2><p className="games-sub muted">{line(booking, session)} · {minutes(session.duration)}</p></div>
            <div className="games-kickoff"><small>{shortDate(session.date)}</small><b className="games-mono light">{hours(session)}</b></div></div></div>
      </article>

      {series && <section className="games-block" aria-label={t('cancel.what')}><div className="games-row"><h2>{t('cancel.what')}</h2><span className="muted games-small">{t('cancel.weekly')}</span></div>
        <div className="games-segment" role="radiogroup" aria-label={t('cancel.scope')}>
          <button role="radio" aria-checked={scope === 'session'} onClick={() => setScope('session')}>{t('cancel.thisSession', { date: compactDate(session.date) })}</button>
          <button role="radio" aria-checked={scope === 'remaining'} disabled={remaining.length < 2} onClick={() => setScope('remaining')}>{t('cancel.remaining', { count: remaining.length })}</button>
        </div></section>}

      <section className={'games-eligibility' + (full ? '' : ' warn')} aria-label={t('cancel.policy')}>
        <div className="games-eligibility-head"><span className="games-check-dot">{full ? <CircleCheck size={17}/> : <ShieldCheck size={17}/>}</span>
          <div><span className="games-caps">{full ? t('cancel.eligible') : refund ? t('cancel.partial') : t('cancel.none')}</span><p>{full ? t('cancel.eligibleDetail') : t('cancel.partialDetail')}</p></div></div>
        <details><summary>{t('cancel.tiers')} <ChevronDown className="games-rotate" size={16}/></summary>
          <div className="games-tiers"><div className="active"><b className="games-mono">100%</b><small>{t('cancel.tierFull')}</small></div><div><b className="games-mono">0%</b><small>{t('cancel.tierNone')}</small></div></div>
        </details>
      </section>

      <section className="games-ledger-card" aria-label={t('cancel.breakdown')}>
        <div className="games-ledger-head"><div className="games-row"><h2>{t('cancel.breakdown')}</h2><span className="games-chip"><Wallet size={14}/> {methodName(booking.method)}</span></div>
          <dl className="games-ledger"><div><dt>{indices.length > 1 ? t('cancel.originalSessions', { count: indices.length }) : t('cancel.original')}</dt><dd>{sar(original)}</dd></div><div><dt>{t('cancel.fee2')}</dt><dd className={fee ? '' : 'success'}>{sar(fee)}</dd></div></dl></div>
        <Perforation tone="charcoal"/>
        <div className="games-ledger-foot"><div><strong>{t('cancel.eligibleRefund')}</strong><small>{refund ? t('cancel.timing') : t('cancel.noTiming')}</small></div><span className="games-amount success">{sar(refund)}</span></div>
      </section>

      <section className="games-block" aria-label={t('cancel.reasonLabel')}><div className="games-row"><h2>{t('cancel.reason')}</h2><span className="muted games-small">{t('status.optional')}</span></div>
        <div className="games-reasons" role="radiogroup" aria-label={t('cancel.reasonLabel')}>{reasons.map(([label, Icon]) => <button key={label} role="radio" aria-checked={reason === label} onClick={() => setReason(reason === label ? '' : label)}><Icon size={17}/>{t('cancel.reasons.' + label)}</button>)}</div>
      </section>

      <section className="games-decision" aria-label={t('cancel.decision')}>
        <button className="button primary" onClick={() => go('booking-details')}>{t('cancel.keep')}</button>
        <button className="button secondary" onClick={() => go('reschedule-booking')}><CalendarSync size={17} className="lime"/> {t('cancel.instead')}</button>
        <div><button className="button games-danger" onClick={confirm} disabled={submitted}><CircleX size={18}/> {t('cancel.confirm')}</button></div>
      </section>
    </div>
  </section>
}

/* ---------- 38 · Booking Cancelled & Refund Status ---------- */
function Cancelled({ booking, go, openDoc, setStore }) {
  const refund = cancellations(booking).at(-1)
  if (!refund) return <Missing go={go} screen={t('cancelled.screen')} title={t('cancelled.missingTitle')} detail={t('cancelled.missingDetail')}/>
  const session = booking.sessions[refund.indices[0]]
  const series = booking.sessions.length > 1
  const due = refund.amount > 0
  const expected = businessDaysAfter(refund.at.slice(0, 10), 5)
  const steps = due ? [
    ['stepCancelled', stampLabel(refund.at), 'Completed'],
    ['stepInitiated', t('cancelled.autoApproved', { percent: refund.percent }), 'Completed'],
    ['stepProcessing', t('cancelled.days'), 'In progress'],
    ['stepCompleted', t('cancelled.expected', { date: shortDate(expected) }), 'Pending'],
  ] : [['stepCancelled', stampLabel(refund.at), 'Completed'], ['stepNone', t('cancelled.within'), 'Closed']]
  const picked = refund.indices.map(i => booking.sessions[i])
  const sameSpace = picked.every(item => spaceShort(item, booking.sport) === spaceShort(session, booking.sport))
  const sameTime = picked.every(item => hours(item) === hours(session))
  return <section className="games-page games-confirm">
    <div className="games-main">
      <section className="games-hero" aria-label={t('cancelled.label')}><ConfirmArt kind="cancel"/>
        <span className="games-eyebrow success">{t('cancelled.eyebrow')}</span><h1>{t('cancelled.title')}</h1>
        <p className="muted">{series && booking.sessions.some(item => item.status !== 'cancelled') ? t('cancelled.some', { count: refund.indices.length }) : t('cancelled.all')}</p></section>
      <article className="games-credential charcoal is-void">
        <div className="games-photo shorter"><img src={photos[booking.sport]} alt=""/><span className="games-photo-shade charcoal"/><Brackets muted/>
          <div className="games-photo-bar"><Pill tone="muted">{t('cancelled.voided')}</Pill><span className="games-mono muted">{ltr(booking.reference)}</span></div></div>
        <div className="games-credential-body tight"><CourtBackdrop variant="void"/><div>
          <h2 className="games-h-md">{sportTitle(booking.sport)}{sameSpace ? ` · ${spaceShort(session, booking.sport)}` : ''}</h2>
          <p className="muted games-small">{picked.map(item => `${compactYear(item.date)}${sameTime ? '' : ' ' + hours(item)}${sameSpace ? '' : ' · ' + spaceShort(item, booking.sport)}`).join(t('app.listJoin'))}{sameTime ? ` · ${hours(session)}` : ''}</p>
        </div></div>
      </article>
      <section className="games-tracking" aria-label={t('cancelled.tracking')}>
        <div className="games-tracking-head"><div><small className="games-caps muted">{t('cancelled.amount')}</small><span className="games-amount success">{sar(refund.amount)}</span></div>
          <div><span className="games-chip"><Wallet size={14}/> {methodName(booking.method)}</span><b className="games-mono muted">{t('cancelled.ref', { ref: ltr(refund.ref) })}</b></div></div>
        <ol className="games-timeline">{steps.map(([key, detail, state], i) => <li key={key} className={state === 'In progress' ? 'active' : state === 'Completed' ? 'done' : 'pending'}>
          <span className="games-node" aria-hidden="true">{state === 'Completed' ? <Check size={14}/> : state === 'In progress' ? <svg className="games-spin" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="#2F3132" strokeWidth="1.5"/><path d="M8 2A6 6 0 0 1 14 8" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round"/></svg> : <i/>}</span>
          <div><strong>{t('cancelled.' + key)}</strong><small className={i === 0 ? 'games-mono' : ''}>{detail}</small></div><span className="games-state">{t('cancelled.state.' + state)}</span></li>)}</ol>
        <p className="muted games-small games-tracking-foot">{due ? t('cancelled.arrival', { method: methodName(booking.method) }) : t('cancelled.noneDue')}</p>
      </section>
      <section className="games-stack" aria-label={t('cancelled.actions')}>
        <button className="button primary" onClick={() => { setStore(old => ({ ...old, tab: 'cancelled' })); go('my-games') }}>{t('cancelled.back')}</button>
        <div className="games-tiles"><button onClick={() => go(booking.sport)}><RotateCcw size={17}/> {t('action.bookAgain')}</button><button onClick={() => openDoc(booking.reference, refund.indices[0], 'invoice')}><ReceiptText size={17}/> {t('cancelled.receipt')}</button></div>
      </section>
    </div>
  </section>
}

export function GamesScreens({ route, go, store, setStore, onOpen, openDoc, unread = 0 }) {
  const select = (ref, index, next) => { setStore(old => ({ ...old, selected: { ref, index, back: old.selected?.ref === ref ? old.selected.back : undefined } })); go(next) }
  const fresh = (ref, index, next) => { setStore(old => ({ ...old, selected: { ref, index } })); go(next) }
  if (route === 'my-games') return <MyGames {...{ store, setStore, go, onOpen, openDoc, unread }} select={fresh}/>
  if (route === 'booking-rescheduled') return <Rescheduled {...{ store, go, openDoc, select }}/>
  const booking = store.selected ? find(store, store.selected.ref) : null
  if (!booking) return <Missing go={go} screen={t('title.' + route)}/>
  const index = Math.min(Math.max(0, store.selected.index || 0), booking.sessions.length - 1)
  const session = booking.sessions[index]
  const props = { store, setStore, booking, index, go, openDoc, select }
  if (route === 'booking-details') return <BookingDetails {...props}/>
  if (route === 'booking-cancelled') return <Cancelled {...props}/>
  if (route === 'review-cancellation') return <ReviewCancellation {...props}/>
  if (session.status === 'cancelled' || session.date < DEMO_TODAY) return <Missing go={go} back="booking-details" action={t('resched.back')} screen={t('resched.title')} title={t('resched.unavailable')} detail={t('resched.onlyUpcoming')}/>
  if (route === 'reschedule-booking') return <Reschedule {...props}/>
  return <ReviewChanges {...props}/>
}
