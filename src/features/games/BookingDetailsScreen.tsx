import { useState } from 'react'
import {
  Ban,
  CalendarDays,
  CalendarSync,
  ChevronDown,
  CircleX,
  MapPin,
  QrCode,
  ReceiptText,
  RotateCcw,
  Share2,
} from 'lucide-react'
import { t, ltr } from '../../i18n'
import { backTarget } from '../../navigation/routes'
import { downloadCalendar, shareBooking } from '../../platform/bookingShare'
import { DEMO_TODAY, activeIndices, hm, mins, paidTotal, totalOf, vatSplit } from '../../domain'
import { PHOTOS as photos } from '../../domain/venue'
import { compactDate, hours, longDate, sar, shortDate, stampLabel } from '../../domain/format'
import { gateOf, methodName, spaceOf, sportTitle } from '../../ui/labels'
import { Button } from '../../ui/kit'
import { mapsUrl, openExternal } from '../../platform'
import { Brackets, CourtBackdrop, Header, Perforation, Pill, Symbol, line } from './GamesArt'
import type { GamesProps } from './GamesArt'

/* ---------- 33 · Booking Details ---------- */
export function BookingDetails({ store, booking, index, go, setStore, openDoc, select }: GamesProps) {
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
  const back = () => go(store.selected?.back || backTarget('booking-details', 'my-games'))
  const share = async () =>
    setNotice(
      await shareBooking(
        t('details.shareTitle'),
        booking,
        booking.sessions.filter(item => item.status !== 'cancelled')
      )
    )
  const calendar = () => {
    const active = booking.sessions.filter(item => item.status !== 'cancelled' && item.date >= DEMO_TODAY)
    if (!active.length) {
      setNotice(t('details.noCalendar'))
      return
    }
    downloadCalendar([{ ...booking, sessions: active }], booking.reference)
    setNotice(t('details.calendarDone'))
  }
  const status = cancelled
    ? t('details.status.cancelled')
    : past
      ? t('details.status.completed')
      : t('details.status.open', { state: change ? t('status.rescheduled') : t('status.confirmed'), gate, time: opens })
  const standard = booking.sessions.reduce((sum, item) => sum + (item.standard ?? item.amount), 0)
  const off = Math.round((standard - totalOf(booking.sessions)) * 100) / 100
  const memberCount = booking.sessions.filter(item => item.memberCycle).length
  return (
    <section className="games-page">
      <Header
        title={t('details.title')}
        back={back}
        backLabel={t('details.back')}
        ruled={false}
        right={
          <button className="icon-button games-back" aria-label={t('details.share')} onClick={share}>
            <Share2 size={17} />
          </button>
        }
      />
      <div className="games-main">
        {series && (
          <section className="games-session-picker" aria-label={t('details.sessions')}>
            <div className="games-row">
              <h2>{t('details.weekly')}</h2>
              <span className="muted games-small">
                {t('details.active', { count: activeIndices(booking).length, total: booking.sessions.length })}
              </span>
            </div>
            <div className="games-session-chips" role="group" aria-label={t('details.chooseSession')}>
              {booking.sessions.map((item, i) => (
                <button
                  key={i}
                  aria-pressed={i === index}
                  onClick={() =>
                    setStore(old => ({
                      ...old,
                      selected: { ref: booking.reference, index: i, back: old.selected?.back },
                    }))
                  }
                >
                  <b>{compactDate(item.date)}</b>
                  <small>
                    {item.status === 'cancelled'
                      ? t('status.cancelled')
                      : item.date < DEMO_TODAY
                        ? t('details.played')
                        : ltr(item.time)}
                  </small>
                </button>
              ))}
            </div>
          </section>
        )}
        <article className={'games-credential' + (cancelled ? ' is-void' : '')}>
          <div className="games-photo">
            <img src={photos[booking.sport]} alt={`${sportTitle(booking.sport)} ${spaceOf(session, booking.sport)}`} />
            <span className="games-photo-shade" />
            <Brackets muted={cancelled} />
            <div className="games-photo-bar">
              <Pill tone={cancelled ? 'muted' : past ? 'success' : 'lime'}>{status}</Pill>
              <span className="games-mono lime">{ltr(booking.reference)}</span>
            </div>
          </div>
          <div className="games-credential-body">
            <CourtBackdrop variant="details" />
            <Symbol className="games-symbol-medium" tone="embossed" />
            <div className="games-venue">
              <span className="games-eyebrow">{t('app.place')}</span>
              <h2>{sportTitle(booking.sport)}</h2>
              <p className="games-sub">
                {line(booking, session)}
                {series ? ' · ' + t('games.sessionOf', { n: index + 1, total: booking.sessions.length }) : ''}
              </p>
            </div>
            <div className="games-facts">
              <div>
                <small>{t('details.dateTime')}</small>
                <strong>{longDate(session.date)}</strong>
                <b className="games-mono">{hours(session)}</b>
              </div>
              <div>
                <small>{t('details.duration')}</small>
                <strong className="games-light">{t('unit.minutes', { count: session.duration })}</strong>
              </div>
            </div>
          </div>
          <Perforation />
          <div className="games-credential-action">
            {cancelled ? (
              <Button secondary className="games-void-button" onClick={() => go('booking-cancelled')}>
                <Ban size={17} /> {t('details.voidButton')}
              </Button>
            ) : past ? (
              <Button secondary onClick={() => openDoc(booking.reference, index, 'invoice')}>
                <ReceiptText size={17} /> {t('games.receipt')}
              </Button>
            ) : (
              <Button onClick={() => openDoc(booking.reference, index, 'entry-pass')}>
                <QrCode size={18} /> {t('details.viewPass')}
              </Button>
            )}
          </div>
        </article>
        {change && (
          <p className="games-change-note">
            <CalendarSync size={15} />{' '}
            {t('details.moved', {
              date: shortDate(change.from.date),
              time: hours(change.from),
              at: stampLabel(change.at),
            })}
          </p>
        )}

        <section className="games-quick" aria-label={t('details.quick')}>
          <button onClick={calendar}>
            <CalendarDays size={20} />
            <span>{t('details.calendar')}</span>
          </button>
          <button onClick={share}>
            <Share2 size={20} />
            <span>{t('details.shareBooking')}</span>
          </button>
          <button onClick={() => openExternal(mapsUrl())}>
            <MapPin size={20} />
            <span>{t('details.directions')}</span>
          </button>
          <button onClick={() => openDoc(booking.reference, index, 'invoice')}>
            <ReceiptText size={20} />
            <span>{t('details.invoice')}</span>
          </button>
        </section>
        {notice && (
          <p className="checkout-notice" role="status">
            {notice}
          </p>
        )}

        <section className="games-editorial" aria-label={t('details.payment')}>
          <details open>
            <summary>
              <div>
                <small className="games-caps muted">{t('details.summary')}</small>
                <span>
                  <strong className="games-amount">{sar(total)}</strong>
                  <span className="muted"> · {methodName(booking.method)}</span>
                </span>
              </div>
              <ChevronDown className="games-rotate" size={20} />
            </summary>
            <dl className="games-ledger">
              {series && (
                <div>
                  <dt>{t('details.weeklySessions', { count: booking.sessions.length })}</dt>
                  <dd>{sar(total)}</dd>
                </div>
              )}
              {off > 0 && (
                <>
                  <div>
                    <dt>{t('details.standard')}</dt>
                    <dd>{sar(standard, true)}</dd>
                  </div>
                  <div>
                    <dt>
                      {t('details.member')}
                      <small>{t('details.memberUsed', { count: memberCount })}</small>
                    </dt>
                    <dd className="lime">−{sar(off, true)}</dd>
                  </div>
                </>
              )}
              <div>
                <dt>{t('details.net')}</dt>
                <dd>{sar(net, true)}</dd>
              </div>
              <div>
                <dt>{t('details.vat')}</dt>
                <dd>{sar(vat, true)}</dd>
              </div>
              <div className="games-ledger-total">
                <dt>{t('details.total')}</dt>
                <dd className="lime">{sar(total)}</dd>
              </div>
              {refunds.map(item => (
                <div key={item.ref}>
                  <dt>
                    {item.kind === 'difference' ? t('details.differenceRefund') : t('details.cancelRefund')} ·{' '}
                    {ltr(item.ref)}
                    <small>
                      {item.status === 'processing' ? t('details.refundProcessing') : t('details.refundNone')}
                    </small>
                  </dt>
                  <dd className="success">−{sar(item.amount)}</dd>
                </div>
              ))}
            </dl>
          </details>
        </section>

        <section className="games-editorial" aria-label={t('details.policies')}>
          <h2>{t('details.policies')}</h2>
          <details className="games-policy">
            <summary>
              {t('details.policyCancel')}
              <ChevronDown className="games-rotate" size={18} />
            </summary>
            <p className="muted">{t('details.policyCancelBody')}</p>
          </details>
          <details className="games-policy">
            <summary>
              {t('details.policyArrival')}
              <ChevronDown className="games-rotate" size={18} />
            </summary>
            <p className="muted">{t('details.policyArrivalBody', { time: opens, gate })}</p>
          </details>
        </section>

        {!cancelled && !past ? (
          <section className="games-manage" aria-label={t('details.manage')}>
            <Button secondary onClick={() => select(booking.reference, index, 'reschedule-booking')}>
              <CalendarSync size={18} className="lime" />{' '}
              {series ? t('details.rescheduleSession') : t('details.reschedule')}
            </Button>
            <div>
              <button
                className="games-danger-link"
                onClick={() => select(booking.reference, index, 'review-cancellation')}
              >
                <CircleX size={16} /> {series ? t('details.cancelSeries') : t('details.cancel')}
              </button>
            </div>
          </section>
        ) : (
          <section className="games-manage">
            <Button onClick={() => go(booking.sport)}>
              <RotateCcw size={16} /> {t('action.bookAgain')}
            </Button>
          </section>
        )}
      </div>
    </section>
  )
}
