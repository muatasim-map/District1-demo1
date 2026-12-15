import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { Bell, CalendarDays, ChevronRight, QrCode, ReceiptText } from 'lucide-react'
import { isRtl, t, ltr } from '../../i18n'
import { ArenaNav } from '../../ui/ArenaNav'
import { downloadCalendar } from '../../platform/bookingShare'
import {
  activeIndices,
  addDays,
  cancellations,
  category,
  paidTotal,
  sortKey,
  upcomingEntries,
  upcomingIndices,
} from '../../domain'
import type { Store } from '../../domain'
import { PHOTOS as photos } from '../../domain/venue'
import { dayMonth, hours, sar, shortDate } from '../../domain/format'
import { gateOf, methodName, minutes } from '../../ui/labels'
import { Button, useTablistKeys } from '../../ui/kit'
import { CompletedCardCorner } from '../../assets/illustrations/games'
import {
  Brackets,
  CourtBackdrop,
  Empty,
  ItemBackdrop,
  Perforation,
  Pill,
  SportGlyph,
  Symbol,
  gameName,
  line,
} from './GamesArt'
import type { SelectBooking } from './GamesArt'

const tabs: Store['tab'][] = ['upcoming', 'completed', 'cancelled']

/* ---------- 32 · My Games ---------- */
export function MyGames({
  store,
  setStore,
  go,
  onOpen,
  openDoc,
  select,
  unread,
}: {
  store: Store
  setStore: Dispatch<SetStateAction<Store>>
  go: (name: string, replace?: boolean) => void
  onOpen: (name: string) => void
  openDoc: (ref: string, index: number, route: string) => void
  select: SelectBooking
  unread: number
}) {
  const tab = store.tab || 'upcoming'
  const setTab = (value: Store['tab']) => setStore(old => ({ ...old, tab: value }))
  const { refs: tabRefs, onKeyDown: onKey } = useTablistKeys(tabs, tab, setTab)
  const upcoming = upcomingEntries(store.bookings)
  const completed = store.bookings
    .filter(item => category(item) === 'completed')
    .sort((a, b) => sortKey(b.sessions.at(-1)!).localeCompare(sortKey(a.sessions.at(-1)!)))
  const cancelled = store.bookings
    .filter(item => cancellations(item).length)
    .sort((a, b) => cancellations(b).at(-1)!.at.localeCompare(cancellations(a).at(-1)!.at))
  const [next, ...later] = upcoming
  const [notice, setNotice] = useState('')
  const weekOf = next && later.every(item => item.session.date <= addDays(next.session.date, 6))
  const rtl = isRtl()
  const exportCalendar = () => {
    if (!upcoming.length) {
      setNotice(t('games.noUpcomingCal'))
      return
    }
    downloadCalendar(
      upcoming.map(({ booking }) => booking),
      'District1-My-Games'
    )
    setNotice(t('games.calendarDone'))
  }
  const index = tabs.indexOf(tab)
  return (
    <section className="games-page arena-page games-list-page">
      <header className="games-top">
        <div>
          <h1>{t('games.title')}</h1>
          <p className="muted">{t('app.place')}</p>
        </div>
        <div className="games-top-actions">
          <button className="icon-button" aria-label={t('games.calendar')} onClick={exportCalendar}>
            <CalendarDays size={18} />
          </button>
          <button
            className="icon-button notification-control"
            aria-label={t('games.notifications')}
            onClick={() => onOpen('notifications')}
          >
            <Bell size={18} />
            {unread > 0 && <i className="notification-dot" aria-hidden="true" />}
          </button>
        </div>
      </header>
      <div className="games-tabs" role="tablist" aria-label={t('games.filter')} onKeyDown={onKey}>
        <span
          className="games-tab-indicator"
          style={{ transform: `translateX(${(rtl ? -1 : 1) * index * 100}%)` }}
          aria-hidden="true"
        >
          <i />
        </span>
        {tabs.map((key, i) => (
          <button
            key={key}
            ref={el => {
              tabRefs.current[i] = el
            }}
            id={'games-tab-' + key}
            role="tab"
            aria-selected={tab === key}
            aria-controls={'games-panel-' + key}
            tabIndex={tab === key ? 0 : -1}
            onClick={() => setTab(key)}
          >
            {t('games.tab.' + key)}
          </button>
        ))}
      </div>
      {notice && (
        <p className="checkout-notice games-notice" role="status">
          {notice}
        </p>
      )}
      <div className="games-panel" role="tabpanel" id={'games-panel-' + tab} aria-labelledby={'games-tab-' + tab}>
        {tab === 'upcoming' &&
          (next ? (
            <>
              <section className="games-next" aria-label={t('games.nextLabel')}>
                <div className="games-row">
                  <span className="games-eyebrow">{t('games.nextUp', { gate: gateOf(next.booking.sport) })}</span>
                  <span className="games-mono muted">{ltr(next.booking.reference)}</span>
                </div>
                <article className="games-credential">
                  <div className="games-photo">
                    <img src={photos[next.booking.sport]} alt="" />
                    <span className="games-photo-shade" />
                    <Brackets />
                    <div className="games-photo-bar">
                      <Pill>{next.booking.changes.length ? t('games.statusRescheduled') : t('status.confirmed')}</Pill>
                      <span className="games-caps">{t('app.venue')}</span>
                    </div>
                  </div>
                  <div className="games-credential-body">
                    <CourtBackdrop variant="next" />
                    <Symbol className="games-symbol-large" />
                    <div className="games-split">
                      <div>
                        <p className="games-eyebrow">{dayMonth(next.session.date)}</p>
                        <h2>{gameName(next.booking, next.session)}</h2>
                        <p className="games-sub">
                          {line(next.booking, next.session)} · {minutes(next.session.duration)}
                          {next.booking.sessions.length > 1
                            ? ' · ' + t('games.sessionOf', { n: next.index + 1, total: next.booking.sessions.length })
                            : ''}
                        </p>
                      </div>
                      <div className="games-kickoff">
                        <small>{t('games.kickoff')}</small>
                        <b className="games-mono">{hours(next.session)}</b>
                      </div>
                    </div>
                  </div>
                  <Perforation />
                  <div className="games-actions-2">
                    <Button onClick={() => openDoc(next.booking.reference, next.index, 'entry-pass')}>
                      <QrCode size={17} /> {t('games.pass')}
                    </Button>
                    <Button secondary onClick={() => select(next.booking.reference, next.index, 'booking-details')}>
                      {t('games.details')}
                    </Button>
                  </div>
                </article>
              </section>
              {later.length > 0 && (
                <section className="games-later" aria-label={weekOf ? t('games.laterWeek') : t('games.comingUp')}>
                  <div className="games-row">
                    <h2>{weekOf ? t('games.laterWeek') : t('games.comingUp')}</h2>
                    <span className="muted games-small">{t('games.bookings', { count: later.length })}</span>
                  </div>
                  {later.map(({ booking, session, index: i }) => (
                    <button
                      key={booking.reference}
                      className="games-item"
                      onClick={() => select(booking.reference, i, 'booking-details')}
                      aria-label={t('games.itemLabel', {
                        title: gameName(booking, session),
                        date: shortDate(session.date),
                        time: ltr(session.time),
                        ref: ltr(booking.reference),
                      })}
                    >
                      <ItemBackdrop sport={booking.sport} />
                      <span className="games-glyph">
                        <SportGlyph sport={booking.sport} />
                      </span>
                      <span className="games-item-text">
                        <span className="games-item-meta">
                          <span>{shortDate(session.date)}</span>
                          <b className="games-mono">{ltr(session.time)}</b>
                          {booking.sessions.length > 1 && (
                            <span className="games-tag">
                              {t('games.weeklyLeft', { count: upcomingIndices(booking).length })}
                            </span>
                          )}
                        </span>
                        <strong>{gameName(booking, session)}</strong>
                        <span className="games-mono muted">
                          {ltr(booking.reference)} · {gateOf(booking.sport)}
                        </span>
                      </span>
                      <ChevronRight className="games-chevron" size={18} />
                    </button>
                  ))}
                </section>
              )}
            </>
          ) : (
            <Empty
              title={t('games.emptyUpcoming.title')}
              detail={t('games.emptyUpcoming.detail')}
              action={t('action.bookGame')}
              onAction={() => go('sports')}
            />
          ))}

        {tab === 'completed' &&
          (completed.length ? (
            <div className="games-stack">
              {completed.map(booking => {
                const last = booking.sessions.at(-1)!
                return (
                  <article key={booking.reference} className="games-card">
                    <CompletedCardCorner />
                    <div className="games-card-top">
                      <div>
                        <span className="muted games-small">
                          {shortDate(last.date)} · {hours(last)}
                        </span>
                        <h2>{gameName(booking, last)}</h2>
                        <p className="muted games-small">
                          {t('games.paid', { amount: sar(paidTotal(booking)), method: methodName(booking.method) })}
                        </p>
                      </div>
                      <Pill tone="success" dot={false}>
                        {t('status.completed')}
                      </Pill>
                    </div>
                    <div className="games-actions-2 ruled">
                      <Button
                        secondary
                        onClick={() => openDoc(booking.reference, booking.sessions.length - 1, 'invoice')}
                      >
                        <ReceiptText size={16} /> {t('games.receipt')}
                      </Button>
                      <Button onClick={() => go(booking.sport)}>{t('action.bookAgain')}</Button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <Empty
              title={t('games.emptyCompleted.title')}
              detail={t('games.emptyCompleted.detail')}
              action={t('action.bookGame')}
              onAction={() => go('sports')}
            />
          ))}

        {tab === 'cancelled' &&
          (cancelled.length ? (
            <div className="games-stack">
              {cancelled.map(booking => {
                const refund = cancellations(booking).at(-1)!
                const session = booking.sessions[refund.indices[0]]
                const partial = activeIndices(booking).length > 0
                return (
                  <article key={booking.reference} className="games-card">
                    <div className="games-card-top">
                      <div>
                        <span className="muted games-small">
                          {shortDate(session.date)} · {hours(session)}
                          {refund.indices.length > 1
                            ? ' · ' + t('games.more', { count: refund.indices.length - 1 })
                            : ''}
                        </span>
                        <h2>{gameName(booking, session)}</h2>
                        <p className="games-mono muted">
                          {t('games.ref', { ref: ltr(booking.reference) })} ·{' '}
                          {partial
                            ? t('games.partial', { count: refund.indices.length, total: booking.sessions.length })
                            : refund.percent === 100
                              ? t('games.fullRefund')
                              : refund.amount
                                ? t('games.percentRefund', { percent: refund.percent })
                                : t('games.noRefund')}
                        </p>
                      </div>
                      <Pill tone={refund.status === 'processing' ? 'warning' : 'muted'} dot={false}>
                        {refund.status === 'processing' ? t('games.refundProcessing') : t('games.noRefundPill')}
                      </Pill>
                    </div>
                    <div className="games-card-foot">
                      <span className="games-mono">
                        {t('games.toMethod', { amount: sar(refund.amount), method: methodName(booking.method) })}
                      </span>
                      <button
                        className="text-link games-link"
                        onClick={() => select(booking.reference, refund.indices[0], 'booking-cancelled')}
                      >
                        {t('games.cancelDetails')}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <Empty title={t('games.emptyCancelled.title')} detail={t('games.emptyCancelled.detail')} />
          ))}
      </div>
      <ArenaNav page="my-games" go={go} />
    </section>
  )
}
