import { useEffect, useState } from 'react'
import {
  Ban,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  QrCode,
  ReceiptText,
  ShieldCheck,
} from 'lucide-react'
import { t, ltr } from '../../i18n'
import { CourtDrawing, PadelCourtArt } from '../../assets/illustrations/booking'
import { CurrentSessionBackdrop, TransitionArrow } from '../../assets/illustrations/games'
import { Calendar } from '../booking/CalendarSheet'
import { downloadCalendar } from '../../platform/bookingShare'
import {
  addDays,
  applyReschedule,
  find,
  hoursBefore,
  paidTotal,
  proposeReschedule,
  rescheduleOptions,
} from '../../domain'
import type { PendingChange, Store } from '../../domain'
import { BADMINTON_MAINTENANCE_COURT, DATE_START, PADEL_COURTS } from '../../domain/venue'
import {
  dayMonth,
  hours,
  longDate,
  mins,
  monthYear,
  sar,
  shortDate,
  timeRange,
  weekdayShort,
} from '../../domain/format'
import {
  courtLabel,
  gateOf,
  methodName,
  minutes,
  padelCourtName,
  spaceOf,
  spaceShort,
  sportTitle,
} from '../../ui/labels'
import { Button, StickyBar } from '../../ui/kit'
import { ConfirmArt, CourtBackdrop, Header, Missing, Perforation, Pill, gameName, line } from './GamesArt'
import type { GamesProps, SelectBooking } from './GamesArt'

/* ---------- 34 · Reschedule ---------- */
export function Reschedule({ store, setStore, booking, index, go }: GamesProps) {
  const current = booking.sessions[index]
  const matching = store.change?.ref === booking.reference && store.change.index === index
  const draft = matching && store.change ? store.change : proposeReschedule(store, booking, index)
  const [calendar, setCalendar] = useState(false)
  const [allTimes, setAllTimes] = useState(() => mins(draft.time || '19:00') < 1080)
  const [anchor, setAnchor] = useState(() => (draft.date < addDays(DATE_START, 5) ? DATE_START : draft.date))
  useEffect(() => {
    if (!matching) setStore(old => ({ ...old, change: draft }))
  }, [matching, draft, setStore])
  const update = (values: Partial<PendingChange>) => setStore(old => ({ ...old, change: { ...draft, ...values } }))
  const options = rescheduleOptions(store, booking, index, draft)
  const chosen = options.find(item => item.time === draft.time)
  const changed = !chosen?.current
  const ready = Boolean(chosen && chosen.status === 'Available' && changed)
  const diff = chosen ? Math.round((chosen.rate - current.amount) * 100) / 100 : 0
  const football = booking.sport === 'football'
  const pickDate = (date: string) => {
    update({ date })
    if (date < anchor || date > addDays(anchor, 4)) setAnchor(date)
  }
  const evening = options.filter(item => mins(item.time) >= 1080)
  const visible = allTimes || football ? options : evening
  if (hoursBefore(current) < 12) {
    return (
      <Missing
        go={go}
        back="booking-details"
        action={t('resched.back')}
        screen={t('resched.title')}
        title={t('resched.unavailable')}
        detail={t('resched.tooLate')}
      />
    )
  }
  return (
    <section className="games-page">
      <Header
        title={t('resched.title')}
        detail={t('games.ref', { ref: ltr(booking.reference) })}
        back={() => go('booking-details')}
        backLabel={t('resched.back')}
        right={<span className="games-badge">{t('resched.free')}</span>}
      />
      <div className="games-main with-bar">
        <section className="games-current" aria-label={t('resched.current')}>
          <CurrentSessionBackdrop />
          <div>
            <span className="games-eyebrow">{t('resched.current')}</span>
            <h2>{gameName(booking, current)}</h2>
            <p>
              {shortDate(current.date)} · {hours(current)}
            </p>
          </div>
          <span className="games-mono">{sar(current.amount)}</span>
        </section>

        <section aria-label={t('resched.newDate')} className="games-block">
          <div className="games-row">
            <h2>{monthYear(anchor)}</h2>
            <button className="games-text-button" onClick={() => setCalendar(true)}>
              <CalendarDays size={16} /> {t('resched.fullCalendar')}
            </button>
          </div>
          <div className="games-dates">
            <button
              className="games-date-arrow"
              aria-label={t('resched.earlier')}
              disabled={anchor <= DATE_START}
              onClick={() => setAnchor(addDays(anchor, -5) < DATE_START ? DATE_START : addDays(anchor, -5))}
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: 5 }, (_, i) => addDays(anchor, i)).map(date => (
              <button
                key={date}
                aria-pressed={draft.date === date}
                aria-label={date === current.date ? t('resched.currentDate', { date: longDate(date) }) : longDate(date)}
                onClick={() => pickDate(date)}
              >
                <small>{weekdayShort(date)}</small>
                <strong>{Number(date.slice(8))}</strong>
                {date === current.date && <i aria-hidden="true" />}
              </button>
            ))}
            <button
              className="games-date-arrow"
              aria-label={t('resched.later')}
              onClick={() => setAnchor(addDays(anchor, 5))}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </section>

        {booking.sport === 'padel' ? (
          <section className="games-map" aria-label={t('resched.selectCourt')}>
            <div className="games-row">
              <div>
                <h2>{t('resched.padelMap')}</h2>
                <span className="muted games-small">{t('resched.padelNote')}</span>
              </div>
              <span className="games-mono lime">{gateOf('padel')}</span>
            </div>
            <div className="games-map-grid">
              {PADEL_COURTS.map((_, court) => (
                <button
                  key={court}
                  className="games-court"
                  aria-pressed={draft.court === court}
                  aria-label={`${courtLabel(court)} · ${padelCourtName(court)}`}
                  onClick={() => update({ court })}
                >
                  <span className="games-court-top">
                    <b>{String(court + 1).padStart(2, '0')}</b>
                    <span className="games-court-tag">
                      {draft.court === court
                        ? t('resched.selected')
                        : current.court === court
                          ? t('resched.current2')
                          : t('resched.available')}
                    </span>
                  </span>
                  <PadelCourtArt selected={draft.court === court} index={court} />
                  <small>{padelCourtName(court)}</small>
                </button>
              ))}
            </div>
          </section>
        ) : booking.sport === 'badminton' ? (
          <section className="games-map" aria-label={t('resched.selectCourt')}>
            <div className="games-row">
              <div>
                <h2>{t('resched.hallMap')}</h2>
                <span className="muted games-small">{t('resched.hallNote')}</span>
              </div>
              <span className="games-mono lime">{gateOf('badminton')}</span>
            </div>
            <div className="games-map-grid three">
              {[0, 1, 2].map(court => (
                <button
                  key={court}
                  className="games-court"
                  disabled={court === BADMINTON_MAINTENANCE_COURT}
                  aria-pressed={draft.court === court}
                  aria-label={
                    courtLabel(court) + (court === BADMINTON_MAINTENANCE_COURT ? ' · ' + t('resched.maintenance') : '')
                  }
                  onClick={() => update({ court })}
                >
                  <span className="games-court-top">
                    <b>{String(court + 1).padStart(2, '0')}</b>
                    <span className="games-court-tag">
                      {court === BADMINTON_MAINTENANCE_COURT
                        ? t('resched.maint')
                        : draft.court === court
                          ? t('resched.selected')
                          : t('resched.open')}
                    </span>
                  </span>
                  <CourtDrawing sport="badminton" zone="" />
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section className="games-map" aria-label={t('resched.pitch', { space: spaceOf(current, 'football') })}>
            <div className="games-row">
              <div>
                <h2>{t('resched.pitch', { space: spaceOf(current, 'football') })}</h2>
                <span className="muted games-small">{t('resched.pitchNote', { gate: gateOf('football') })}</span>
              </div>
            </div>
            <p className="muted games-small">{t('resched.pitchHelp')}</p>
          </section>
        )}

        <section aria-label={t('resched.duration')} className="games-block">
          <div className="games-row">
            <h2>{t('resched.duration')}</h2>
            <span className="muted games-small">{t('resched.original', { minutes: minutes(current.duration) })}</span>
          </div>
          <div className="games-segment" role="group" aria-label={t('resched.sessionDuration')}>
            {[60, 90].map(value => (
              <button key={value} aria-pressed={draft.duration === value} onClick={() => update({ duration: value })}>
                {minutes(value)}
              </button>
            ))}
          </div>
        </section>

        <section aria-label={t('resched.slotsLabel')} className="games-block">
          <div className="games-row">
            <h2>{allTimes || football ? t('resched.allTimes') : t('resched.evening')}</h2>
            <span className="muted games-small">{t('resched.versus', { amount: sar(current.amount) })}</span>
          </div>
          <div className="games-slots">
            {visible.map(item => {
              const slotDiff = Math.round((item.rate - current.amount) * 100) / 100
              const open = item.status === 'Available'
              const label = item.current
                ? t('resched.currentBooking')
                : !open
                  ? t('slot.' + item.status)
                  : slotDiff === 0
                    ? t('resched.samePrice')
                    : slotDiff > 0
                      ? t('resched.more', { amount: sar(slotDiff) })
                      : t('resched.less', { amount: sar(-slotDiff) })
              return (
                <button
                  key={item.time}
                  className={!open ? 'is-off' : ''}
                  disabled={!open}
                  aria-pressed={draft.time === item.time}
                  onClick={() => update({ time: item.time })}
                  aria-label={t('resched.slotLabel', { range: timeRange(item.time, draft.duration), label })}
                >
                  <span className="games-slot-top">
                    <b className="games-mono">{timeRange(item.time, draft.duration)}</b>
                    {draft.time === item.time && open ? <CircleCheck size={16} /> : !open && <Ban size={15} />}
                  </span>
                  <small className={!open ? 'error-text' : item.current ? '' : slotDiff > 0 ? 'lime' : 'success'}>
                    {label}
                  </small>
                </button>
              )
            })}
          </div>
          {!football && (
            <button className="games-text-button" onClick={() => setAllTimes(!allTimes)} aria-expanded={allTimes}>
              {allTimes ? t('resched.showEvening') : t('resched.showEarlier')}
            </button>
          )}
          {!ready && (
            <p className="muted games-small" role="status">
              {!chosen || chosen.status !== 'Available' ? t('resched.notAvailable') : t('resched.chooseNew')}
            </p>
          )}
        </section>
      </div>
      <StickyBar
        className="games-bar"
        summary={
          <div>
            <small>
              {shortDate(draft.date)} · {football ? spaceShort(current, 'football') : courtLabel(draft.court)} ·{' '}
              {ltr(draft.time)}
            </small>
            <strong className={diff > 0 ? 'lime' : ''}>
              {diff > 0
                ? `+${sar(diff)}`
                : diff < 0
                  ? t('resched.back2', { amount: sar(-diff) })
                  : t('resched.noExtra')}{' '}
              <span>({sar(chosen ? chosen.rate : current.amount)})</span>
            </strong>
          </div>
        }
      >
        <Button arrow disabled={!ready} onClick={() => go('review-changes')}>
          {t('resched.review')}
        </Button>
      </StickyBar>
      {calendar && (
        <Calendar
          draft={{
            sport: booking.sport,
            format: current.format,
            court: draft.court,
            duration: draft.duration,
            date: draft.date,
          }}
          onClose={() => setCalendar(false)}
          onConfirm={date => {
            pickDate(date)
            setAnchor(date)
            setCalendar(false)
          }}
        />
      )}
    </section>
  )
}

/* ---------- 35 · Review Changes ---------- */
export function ReviewChanges({ store, setStore, booking, index, go }: GamesProps) {
  const current = booking.sessions[index]
  const draft = store.change?.ref === booking.reference && store.change.index === index ? store.change : null
  const option = draft && rescheduleOptions(store, booking, index, draft).find(item => item.time === draft.time)
  if (!draft || !option || option.status !== 'Available' || option.current) {
    return (
      <Missing
        go={go}
        back="reschedule-booking"
        action={t('review.backShort')}
        screen={t('review.title')}
        title={t('review.missingTitle')}
        detail={t('review.missingDetail')}
      />
    )
  }
  const diff = Math.round((option.rate - current.amount) * 100) / 100
  const nextSession = { ...current, ...draft, amount: option.rate }
  const method = methodName(booking.method)
  const confirm = () => {
    setStore(old =>
      applyReschedule(old, draft, option.rate, { standard: option.standard, memberCycle: option.memberCycle })
    )
    go('booking-rescheduled', true)
  }
  const moved = dayMonth(draft.date)
  return (
    <section className="games-page">
      <Header
        title={t('review.title')}
        detail={t('games.ref', { ref: ltr(booking.reference) })}
        back={() => go('reschedule-booking')}
        backLabel={t('review.back')}
      />
      <div className="games-main with-bar roomy">
        <section className="games-compare" aria-label={t('review.comparison')}>
          <article className="games-previous">
            <div>
              <span className="games-caps muted">{t('review.previous')}</span>
              <p className="games-strike">{dayMonth(current.date)}</p>
              <p className="muted games-small">
                {hours(current)} · {gameName(booking, current)}
              </p>
            </div>
            <span className="games-mono muted">{sar(current.amount)}</span>
          </article>
          <TransitionArrow />
          <article className="games-updated">
            <CourtBackdrop variant="review" />
            <div>
              <span className="games-eyebrow">{t('review.updated')}</span>
              <h2>{moved}</h2>
              <p>
                {hours(nextSession)} · {gameName(booking, nextSession)}
              </p>
            </div>
            <span className="games-mono lime">{sar(option.rate)}</span>
          </article>
        </section>
        <section className="games-editorial" aria-label={t('review.adjustment')}>
          <h2>{t('review.adjustment')}</h2>
          <dl className="games-ledger">
            <div>
              <dt>{t('review.previousPaid')}</dt>
              <dd>{sar(current.amount)}</dd>
            </div>
            <div>
              <dt>{t('review.newTotal')}</dt>
              <dd>{sar(option.rate)}</dd>
            </div>
            <div className="games-ledger-final">
              <dt>
                <strong>{diff > 0 ? t('review.additional') : diff < 0 ? t('review.refund') : t('review.none')}</strong>
                <small>{t('review.vatNote')}</small>
              </dt>
              <dd className={diff < 0 ? 'success' : 'lime'}>
                {diff > 0 ? '+' : diff < 0 ? '−' : ''}
                {sar(Math.abs(diff))}
              </dd>
            </div>
          </dl>
        </section>
        <section className="games-reassure" aria-label={t('review.policy')}>
          <ShieldCheck size={18} />
          <p className="muted">
            {diff > 0
              ? t('review.chargeNote', { date: moved, amount: sar(diff), method })
              : diff < 0
                ? t('review.refundNote', { date: moved, amount: sar(-diff), method })
                : t('review.sameNote', { date: moved })}{' '}
            {t('review.stays')}
          </p>
        </section>
      </div>
      <StickyBar className="games-bar single">
        <Button arrow onClick={confirm}>
          {diff > 0 ? t('review.pay', { amount: sar(diff) }) : t('review.confirm')}
        </Button>
      </StickyBar>
    </section>
  )
}

/* ---------- 36 · Booking Rescheduled ---------- */
export function Rescheduled({
  store,
  go,
  openDoc,
  select,
}: {
  store: Store
  go: (name: string, replace?: boolean) => void
  openDoc: (ref: string, index: number, route: string) => void
  select: SelectBooking
}) {
  const last = store.lastChange
  const booking = last && find(store, last.ref)
  const [notice, setNotice] = useState('')
  if (!last || !booking) {
    return (
      <Missing
        go={go}
        screen={t('title.booking-rescheduled')}
        title={t('done.missingTitle')}
        detail={t('done.missingDetail')}
      />
    )
  }
  const session = booking.sessions[last.index]
  return (
    <section className="games-page games-confirm">
      <div className="games-main">
        <section className="games-hero" aria-label={t('done.label')}>
          <ConfirmArt kind="reschedule" />
          <span className="games-eyebrow">{t('done.eyebrow')}</span>
          <h1>{t('done.title')}</h1>
          <p className="muted">{t('done.detail', { date: dayMonth(last.to.date) })}</p>
        </section>
        <article className="games-ticket">
          <header>
            <CourtBackdrop variant="resched" />
            <Pill>{session.status === 'cancelled' ? t('status.cancelled') : t('games.statusRescheduled')}</Pill>
            <div>
              <small className="games-caps">{t('done.ref')}</small>
              <b className="games-mono lime">{ltr(booking.reference)}</b>
            </div>
          </header>
          <Perforation />
          <div className="games-ticket-body">
            <div>
              <h2>{sportTitle(booking.sport)}</h2>
              <p className="muted">
                {line(booking, session)} · {gateOf(booking.sport)}
              </p>
            </div>
            <div className="games-facts plain">
              <div>
                <small>{t('done.updatedDate')}</small>
                <strong className="lime">{longDate(last.to.date)}</strong>
              </div>
              <div>
                <small>{t('done.time')}</small>
                <b className="games-mono">{hours(last.to)}</b>
              </div>
            </div>
            <div className="games-ticket-foot">
              <span className="muted">
                {last.diff > 0
                  ? t('done.additional', { amount: sar(last.diff) })
                  : last.diff < 0
                    ? t('done.refund', { amount: sar(-last.diff) })
                    : t('done.none')}
              </span>
              <b className="games-mono lime">{t('done.paid', { amount: sar(paidTotal(booking)) })}</b>
            </div>
          </div>
        </article>
        <section className="games-stack" aria-label={t('done.actions')}>
          <Button onClick={() => select(booking.reference, last.index, 'booking-details')}>{t('done.view')}</Button>
          <div className="games-tiles">
            <button onClick={() => openDoc(booking.reference, last.index, 'entry-pass')}>
              <QrCode size={17} /> {t('done.pass')}
            </button>
            <button
              onClick={() => {
                downloadCalendar([{ ...booking, sessions: [session] }], booking.reference)
                setNotice(t('done.calendarDone'))
              }}
            >
              <CalendarDays size={17} /> {t('done.calendar')}
            </button>
            <button onClick={() => openDoc(booking.reference, last.index, 'invoice')}>
              <ReceiptText size={17} /> {t('done.invoice')}
            </button>
            <button onClick={() => go('my-games')}>
              <CalendarDays size={17} /> {t('done.games')}
            </button>
          </div>
          {notice && (
            <p className="checkout-notice" role="status">
              {notice}
            </p>
          )}
        </section>
      </div>
    </section>
  )
}
