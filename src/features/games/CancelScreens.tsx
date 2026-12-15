import { useState } from 'react'
import {
  CalendarSync,
  CalendarX2,
  Check,
  ChevronDown,
  CircleCheck,
  CircleX,
  Ellipsis,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
  UserX,
  Wallet,
} from 'lucide-react'
import { t, ltr } from '../../i18n'
import {
  DEMO_TODAY,
  applyCancellation,
  businessDaysAfter,
  cancellationQuote,
  cancellations,
  upcomingIndices,
} from '../../domain'
import { PHOTOS as photos } from '../../domain/venue'
import { compactDate, compactYear, hours, sar, shortDate, stampLabel } from '../../domain/format'
import { gateOf, methodName, minutes, spaceOf, spaceShort, sportTitle } from '../../ui/labels'
import { Button } from '../../ui/kit'
import { TimelineSpinner } from '../../assets/illustrations/games'
import { Brackets, ConfirmArt, CourtBackdrop, Header, Missing, Perforation, Pill, Symbol, line } from './GamesArt'
import type { GamesProps } from './GamesArt'

const reasons = [
  ['Change of plans', CalendarX2],
  ['Incorrect booking', CalendarSync],
  ['Unable to attend', UserX],
  ['Other', Ellipsis],
] as const

/* ---------- 37 · Review Cancellation ---------- */
export function ReviewCancellation({ setStore, booking, index, go }: GamesProps) {
  const session = booking.sessions[index]
  const series = booking.sessions.length > 1
  const remaining = upcomingIndices(booking).filter(i => i >= index)
  const [scope, setScope] = useState<'session' | 'remaining'>('session')
  const [reason, setReason] = useState('Change of plans')
  const [submitted, setSubmitted] = useState(false)
  if (session.status === 'cancelled' || session.date < DEMO_TODAY) {
    return (
      <Missing
        go={go}
        back="booking-details"
        action={t('cancel.back')}
        screen={t('cancel.title')}
        title={t('cancel.unavailable')}
        detail={t('cancel.inactive')}
      />
    )
  }
  const indices = scope === 'remaining' ? remaining : [index]
  const { original, refund, fee, full } = cancellationQuote(booking, indices)
  const confirm = () => {
    if (submitted) return
    setSubmitted(true)
    setStore(old => applyCancellation(old, booking.reference, indices, reason))
    go('booking-cancelled', true)
  }
  return (
    <section className="games-page">
      <Header
        title={t('cancel.title')}
        detail={t('games.ref', { ref: ltr(booking.reference) })}
        back={() => go('booking-details')}
        backLabel={t('cancel.back')}
        right={
          <span className="games-badge neutral">
            <i aria-hidden="true" className={full ? 'ok' : 'warn'} />
            {full ? t('cancel.free') : t('cancel.fee')}
          </span>
        }
      />
      <div className="games-main">
        <article className="games-credential charcoal">
          <div className="games-photo short">
            <img src={photos[booking.sport]} alt={`${sportTitle(booking.sport)} ${spaceOf(session, booking.sport)}`} />
            <span className="games-photo-shade charcoal" />
            <Brackets />
            <div className="games-photo-bar">
              <Pill>{t('cancel.confirmedGate', { gate: gateOf(booking.sport) })}</Pill>
              <span className="games-mono lime">{ltr(booking.reference)}</span>
            </div>
          </div>
          <div className="games-credential-body tight">
            <CourtBackdrop variant="cancel" />
            <Symbol className="games-symbol-small" tone="embossed" />
            <div className="games-split">
              <div>
                <span className="games-eyebrow">{t('app.place')}</span>
                <h2>{sportTitle(booking.sport)}</h2>
                <p className="games-sub muted">
                  {line(booking, session)} · {minutes(session.duration)}
                </p>
              </div>
              <div className="games-kickoff">
                <small>{shortDate(session.date)}</small>
                <b className="games-mono light">{hours(session)}</b>
              </div>
            </div>
          </div>
        </article>

        {series && (
          <section className="games-block" aria-label={t('cancel.what')}>
            <div className="games-row">
              <h2>{t('cancel.what')}</h2>
              <span className="muted games-small">{t('cancel.weekly')}</span>
            </div>
            <div className="games-segment" role="radiogroup" aria-label={t('cancel.scope')}>
              <button role="radio" aria-checked={scope === 'session'} onClick={() => setScope('session')}>
                {t('cancel.thisSession', { date: compactDate(session.date) })}
              </button>
              <button
                role="radio"
                aria-checked={scope === 'remaining'}
                disabled={remaining.length < 2}
                onClick={() => setScope('remaining')}
              >
                {t('cancel.remaining', { count: remaining.length })}
              </button>
            </div>
          </section>
        )}

        <section className={'games-eligibility' + (full ? '' : ' warn')} aria-label={t('cancel.policy')}>
          <div className="games-eligibility-head">
            <span className="games-check-dot">{full ? <CircleCheck size={17} /> : <ShieldCheck size={17} />}</span>
            <div>
              <span className="games-caps">
                {full ? t('cancel.eligible') : refund ? t('cancel.partial') : t('cancel.none')}
              </span>
              <p>{full ? t('cancel.eligibleDetail') : t('cancel.partialDetail')}</p>
            </div>
          </div>
          <details>
            <summary>
              {t('cancel.tiers')} <ChevronDown className="games-rotate" size={16} />
            </summary>
            <div className="games-tiers">
              <div className="active">
                <b className="games-mono">100%</b>
                <small>{t('cancel.tierFull')}</small>
              </div>
              <div>
                <b className="games-mono">0%</b>
                <small>{t('cancel.tierNone')}</small>
              </div>
            </div>
          </details>
        </section>

        <section className="games-ledger-card" aria-label={t('cancel.breakdown')}>
          <div className="games-ledger-head">
            <div className="games-row">
              <h2>{t('cancel.breakdown')}</h2>
              <span className="games-chip">
                <Wallet size={14} /> {methodName(booking.method)}
              </span>
            </div>
            <dl className="games-ledger">
              <div>
                <dt>
                  {indices.length > 1 ? t('cancel.originalSessions', { count: indices.length }) : t('cancel.original')}
                </dt>
                <dd>{sar(original)}</dd>
              </div>
              <div>
                <dt>{t('cancel.fee2')}</dt>
                <dd className={fee ? '' : 'success'}>{sar(fee)}</dd>
              </div>
            </dl>
          </div>
          <Perforation tone="charcoal" />
          <div className="games-ledger-foot">
            <div>
              <strong>{t('cancel.eligibleRefund')}</strong>
              <small>{refund ? t('cancel.timing') : t('cancel.noTiming')}</small>
            </div>
            <span className="games-amount success">{sar(refund)}</span>
          </div>
        </section>

        <section className="games-block" aria-label={t('cancel.reasonLabel')}>
          <div className="games-row">
            <h2>{t('cancel.reason')}</h2>
            <span className="muted games-small">{t('status.optional')}</span>
          </div>
          <div className="games-reasons" role="radiogroup" aria-label={t('cancel.reasonLabel')}>
            {reasons.map(([label, Icon]) => (
              <button
                key={label}
                role="radio"
                aria-checked={reason === label}
                onClick={() => setReason(reason === label ? '' : label)}
              >
                <Icon size={17} />
                {t('cancel.reasons.' + label)}
              </button>
            ))}
          </div>
        </section>

        <section className="games-decision" aria-label={t('cancel.decision')}>
          <Button onClick={() => go('booking-details')}>{t('cancel.keep')}</Button>
          <Button secondary onClick={() => go('reschedule-booking')}>
            <CalendarSync size={17} className="lime" /> {t('cancel.instead')}
          </Button>
          <div>
            <Button variant="plain" className="games-danger" onClick={confirm} disabled={submitted}>
              <CircleX size={18} /> {t('cancel.confirm')}
            </Button>
          </div>
        </section>
      </div>
    </section>
  )
}

/* ---------- 38 · Booking Cancelled & Refund Status ---------- */
export function Cancelled({
  booking,
  go,
  openDoc,
  setStore,
}: Pick<GamesProps, 'booking' | 'go' | 'openDoc' | 'setStore'>) {
  const refund = cancellations(booking).at(-1)
  if (!refund) {
    return (
      <Missing
        go={go}
        screen={t('cancelled.screen')}
        title={t('cancelled.missingTitle')}
        detail={t('cancelled.missingDetail')}
      />
    )
  }
  const session = booking.sessions[refund.indices[0]]
  const series = booking.sessions.length > 1
  const due = refund.amount > 0
  const expected = businessDaysAfter(refund.at.slice(0, 10), 5)
  const steps = due
    ? [
        ['stepCancelled', stampLabel(refund.at), 'Completed'],
        ['stepInitiated', t('cancelled.autoApproved', { percent: refund.percent }), 'Completed'],
        ['stepProcessing', t('cancelled.days'), 'In progress'],
        ['stepCompleted', t('cancelled.expected', { date: shortDate(expected) }), 'Pending'],
      ]
    : [
        ['stepCancelled', stampLabel(refund.at), 'Completed'],
        ['stepNone', t('cancelled.within'), 'Closed'],
      ]
  const picked = refund.indices.map(i => booking.sessions[i])
  const sameSpace = picked.every(item => spaceShort(item, booking.sport) === spaceShort(session, booking.sport))
  const sameTime = picked.every(item => hours(item) === hours(session))
  return (
    <section className="games-page games-confirm">
      <div className="games-main">
        <section className="games-hero" aria-label={t('cancelled.label')}>
          <ConfirmArt kind="cancel" />
          <span className="games-eyebrow success">{t('cancelled.eyebrow')}</span>
          <h1>{t('cancelled.title')}</h1>
          <p className="muted">
            {series && booking.sessions.some(item => item.status !== 'cancelled')
              ? t('cancelled.some', { count: refund.indices.length })
              : t('cancelled.all')}
          </p>
        </section>
        <article className="games-credential charcoal is-void">
          <div className="games-photo shorter">
            <img src={photos[booking.sport]} alt="" />
            <span className="games-photo-shade charcoal" />
            <Brackets muted />
            <div className="games-photo-bar">
              <Pill tone="muted">{t('cancelled.voided')}</Pill>
              <span className="games-mono muted">{ltr(booking.reference)}</span>
            </div>
          </div>
          <div className="games-credential-body tight">
            <CourtBackdrop variant="void" />
            <div>
              <h2 className="games-h-md">
                {sportTitle(booking.sport)}
                {sameSpace ? ` · ${spaceShort(session, booking.sport)}` : ''}
              </h2>
              <p className="muted games-small">
                {picked
                  .map(
                    item =>
                      `${compactYear(item.date)}${sameTime ? '' : ' ' + hours(item)}${sameSpace ? '' : ' · ' + spaceShort(item, booking.sport)}`
                  )
                  .join(t('app.listJoin'))}
                {sameTime ? ` · ${hours(session)}` : ''}
              </p>
            </div>
          </div>
        </article>
        <section className="games-tracking" aria-label={t('cancelled.tracking')}>
          <div className="games-tracking-head">
            <div>
              <small className="games-caps muted">{t('cancelled.amount')}</small>
              <span className="games-amount success">{sar(refund.amount)}</span>
            </div>
            <div>
              <span className="games-chip">
                <Wallet size={14} /> {methodName(booking.method)}
              </span>
              <b className="games-mono muted">{t('cancelled.ref', { ref: ltr(refund.ref) })}</b>
            </div>
          </div>
          <ol className="games-timeline">
            {steps.map(([key, detail, state], i) => (
              <li key={key} className={state === 'In progress' ? 'active' : state === 'Completed' ? 'done' : 'pending'}>
                <span className="games-node" aria-hidden="true">
                  {state === 'Completed' ? <Check size={14} /> : state === 'In progress' ? <TimelineSpinner /> : <i />}
                </span>
                <div>
                  <strong>{t('cancelled.' + key)}</strong>
                  <small className={i === 0 ? 'games-mono' : ''}>{detail}</small>
                </div>
                <span className="games-state">{t('cancelled.state.' + state)}</span>
              </li>
            ))}
          </ol>
          <p className="muted games-small games-tracking-foot">
            {due ? t('cancelled.arrival', { method: methodName(booking.method) }) : t('cancelled.noneDue')}
          </p>
        </section>
        <section className="games-stack" aria-label={t('cancelled.actions')}>
          <Button
            onClick={() => {
              setStore(old => ({ ...old, tab: 'cancelled' }))
              go('my-games')
            }}
          >
            {t('cancelled.back')}
          </Button>
          <div className="games-tiles">
            <button onClick={() => go(booking.sport)}>
              <RotateCcw size={17} /> {t('action.bookAgain')}
            </button>
            <button onClick={() => openDoc(booking.reference, refund.indices[0], 'invoice')}>
              <ReceiptText size={17} /> {t('cancelled.receipt')}
            </button>
          </div>
        </section>
      </div>
    </section>
  )
}
