// 21 & 22 · Recurring booking setup and weekly series review.
import { useState } from 'react'
import { Minus, Plus, Repeat2 } from 'lucide-react'
import { t, ltr } from '../../i18n'
import { ConflictIcon, RecurrenceArt, SeriesCourtMarks, SeriesCredentialArt } from '../../assets/illustrations/booking'
import { slots } from '../../domain/venue'
import type { Draft } from '../../domain/venue'
import { buildSeries, reviewSeries, seriesAlternatives } from '../../domain/bookings'
import type { CheckoutDraft, SeriesItem } from '../../domain/bookings'
import { formatDate, price, shortDate, timeRange, weekdayLong } from '../../domain/format'
import { courtLabel, minutes, padelCourtName, sportTitle } from '../../ui/labels'
import { Button, PageHeader, StickyBar } from '../../ui/kit'

export function SeriesSetup({
  draft,
  count,
  setCount,
  onBack,
  onReview,
}: {
  draft: Draft
  count: number
  setCount: (n: number) => void
  onBack: () => void
  onReview: (dates: SeriesItem[]) => void
}) {
  const [custom, setCustom] = useState(false)
  const dates = buildSeries(draft, count)
  const range = timeRange(draft.time, draft.duration)

  return (
    <section className="schedule-page series-page">
      <PageHeader
        className="schedule-header"
        title={t('series.title')}
        subtitle={`${sportTitle(draft.sport)} · ${range}`}
        back={onBack}
        iconSize={17}
      />
      <div className="schedule-main">
        <div className="series-intro">
          <RecurrenceArt />
          <div>
            <h2>{t('series.heading')}</h2>
            <p className="muted">{t('series.detail')}</p>
          </div>
        </div>
        <div className="series-card">
          <SeriesCourtMarks />
          <div className="series-card-top">
            <div>
              <p className="eyebrow">{sportTitle('padel')}</p>
              <h2>
                {courtLabel(draft.court)} · {padelCourtName(draft.court)}
              </h2>
            </div>
            <span className="series-pill">{t('series.weeklyBadge')}</span>
          </div>
          <dl className="series-facts">
            <div>
              <dt>{t('series.day')}</dt>
              <dd>{weekdayLong(draft.date)}</dd>
            </div>
            <div>
              <dt>{t('series.time')}</dt>
              <dd>{ltr(range)}</dd>
            </div>
            <div>
              <dt>{t('series.durationLabel')}</dt>
              <dd>{minutes(draft.duration)}</dd>
            </div>
          </dl>
        </div>
        <div className="schedule-panel series-config">
          <div className="series-range">
            <span>
              {t('series.start')}
              <strong>{shortDate(draft.date)}</strong>
            </span>
            <span>
              {t('series.end')}
              <strong>{shortDate(dates.at(-1)!.date)}</strong>
            </span>
          </div>
          <div className="schedule-heading">
            <div>
              <h2>{t('series.count')}</h2>
              <span className="helper muted">{t('series.upTo')}</span>
            </div>
            <div className="stepper">
              <button
                type="button"
                className="icon-button"
                aria-label={t('series.less')}
                disabled={count <= 2}
                onClick={() => setCount(count - 1)}
              >
                <Minus size={16} />
              </button>
              <strong aria-live="polite">{count}</strong>
              <button
                type="button"
                className="icon-button"
                aria-label={t('series.more')}
                disabled={count >= 12}
                onClick={() => setCount(count + 1)}
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
          <div className="series-presets">
            {[2, 4, 8].map(value => (
              <button
                type="button"
                key={value}
                aria-pressed={!custom && count === value}
                onClick={() => {
                  setCustom(false)
                  setCount(value)
                }}
              >
                {t('series.weeks', { count: value })}
              </button>
            ))}
            <button type="button" aria-pressed={custom} onClick={() => setCustom(true)}>
              {t('series.custom')}
            </button>
          </div>
          {custom && (
            <label className="series-custom">
              {t('series.customLabel')}
              <input
                type="number"
                min="2"
                max="12"
                aria-label={t('series.weeksLabel')}
                value={count}
                onChange={event => setCount(Math.min(12, Math.max(2, Number(event.target.value) || 2)))}
              />
            </label>
          )}
        </div>
        <section className="schedule-panel">
          <div className="schedule-heading">
            <h2>{t('series.schedule')}</h2>
            <span>{t('series.sessions', { count })}</span>
          </div>
          <div className="series-dates">
            {dates.map(item => (
              <div key={item.id}>
                <strong>{formatDate(item.date, { weekday: 'short', day: 'numeric', month: 'short' })}</strong>
                <span>
                  {ltr(range)} · {courtLabel(item.court)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
      <StickyBar className="schedule-bar">
        <Button arrow onClick={() => onReview(dates)}>
          {t('series.check')}
        </Button>
      </StickyBar>
    </section>
  )
}

export function SeriesReview({
  draft,
  series,
  setSeries,
  member,
  onBack,
  onCheckout,
  seriesRef,
}: {
  draft: Draft
  series: SeriesItem[]
  setSeries: React.Dispatch<React.SetStateAction<SeriesItem[]>>
  member: boolean | ((date: string) => boolean)
  onBack: () => void
  onCheckout: (selection: CheckoutDraft) => void
  seriesRef: string
}) {
  const [edit, setEdit] = useState<{ id: string; mode: 'time' | 'court' } | null>(null)
  const options = (item: SeriesItem, court = item.court) =>
    slots({ ...draft, date: item.date, court }, member).filter(slot => slot.status === 'Available')
  const { reviewed, included, total, net, vat, unresolved, checkoutDraft } = reviewSeries(draft, series, member)
  const change = (id: string, values: Partial<SeriesItem>) =>
    setSeries(old => old.map(item => (item.id === id ? { ...item, ...values } : item)))

  return (
    <section className="schedule-page series-page">
      <PageHeader className="schedule-header" title={t('series.review')} back={onBack} iconSize={17} />
      <div className="schedule-main">
        <div className="series-card review-card">
          <SeriesCredentialArt />
          <button type="button" className="pill" onClick={onBack}>
            {t('action.edit')}
          </button>
          <p className="eyebrow">
            {sportTitle('padel')} · {courtLabel(draft.court)}
          </p>
          <h2>{t('series.every', { day: weekdayLong(draft.date) })}</h2>
          <p>{t('series.perSession', { range: timeRange(draft.time, draft.duration), count: draft.duration })}</p>
        </div>
        <div className="series-notice">
          <Repeat2 size={16} />
          <span>{t('series.excluded')}</span>
          <b>{ltr(seriesRef)}</b>
        </div>
        <section className="schedule-panel">
          <div className="schedule-heading">
            <h2>{t('series.availability')}</h2>
            <span>{t('series.ofAvailable', { count: included.length, total: series.length })}</span>
          </div>
          <div className="series-occurrences">
            {reviewed.map(item => (
              <article
                key={item.id}
                className={`series-occurrence ${!item.slot && !item.skipped ? 'has-conflict' : item.skipped ? 'is-skipped' : 'is-ok'}`}
              >
                {!item.slot && !item.skipped && <ConflictIcon />}
                <div>
                  <strong>
                    {formatDate(item.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                  </strong>
                  <span className={item.skipped ? 'muted' : item.slot ? 'available' : 'held'}>
                    {item.skipped ? t('series.skipped') : item.slot ? t('series.available') : t('series.unavailable')} ·{' '}
                    {timeRange(item.time, draft.duration)} · {courtLabel(item.court)}
                  </span>
                </div>
                <b>{item.skipped || !item.slot ? '—' : price(item.slot.rate)}</b>
                {!item.slot && !item.skipped && (
                  <div className="occurrence-actions">
                    <Button
                      secondary
                      onClick={() =>
                        setEdit(edit?.id === item.id && edit.mode === 'time' ? null : { id: item.id, mode: 'time' })
                      }
                    >
                      {t('series.anotherTime')}
                    </Button>
                    <Button
                      secondary
                      onClick={() =>
                        setEdit(edit?.id === item.id && edit.mode === 'court' ? null : { id: item.id, mode: 'court' })
                      }
                    >
                      {t('series.changeCourt')}
                    </Button>
                    <Button
                      secondary
                      onClick={() => {
                        change(item.id, { skipped: true })
                        setEdit(null)
                      }}
                    >
                      {t('series.skip')}
                    </Button>
                  </div>
                )}
                {item.skipped && (
                  <button
                    type="button"
                    className="occurrence-undo text-link"
                    onClick={() => change(item.id, { skipped: false })}
                  >
                    {t('series.undo')}
                  </button>
                )}
                {edit?.id === item.id && (
                  <div className="occurrence-actions">
                    {edit.mode === 'time' ? (
                      options(item).length ? (
                        options(item).map(slot => (
                          <Button
                            key={slot.time}
                            secondary
                            onClick={() => {
                              change(item.id, { time: slot.time })
                              setEdit(null)
                            }}
                          >
                            {timeRange(slot.time, draft.duration)} · {price(slot.rate)}
                          </Button>
                        ))
                      ) : (
                        <p className="muted">{t('series.noTimes')}</p>
                      )
                    ) : (
                      (() => {
                        const alternatives = seriesAlternatives(draft, item, member)
                        return alternatives.length ? (
                          alternatives.map(court => (
                            <Button
                              key={court}
                              secondary
                              onClick={() => {
                                change(item.id, { court })
                                setEdit(null)
                              }}
                            >
                              {courtLabel(court)}
                            </Button>
                          ))
                        ) : (
                          <p className="muted">{t('series.noCourt')}</p>
                        )
                      })()
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
        <section className="schedule-panel series-finance">
          <div className="schedule-heading">
            <h2>{t('series.finance')}</h2>
            <span>{t('series.vatIncluded')}</span>
          </div>
          <div>
            <span>{t('series.included')}</span>
            <strong>{included.length}</strong>
          </div>
          <div>
            <span>{t('series.skippedCount')}</span>
            <strong>{series.filter(item => item.skipped).length}</strong>
          </div>
          <details className="vat-breakdown">
            <summary>{t('series.breakdown')}</summary>
            <div>
              <span>{t('series.subtotal')}</span>
              <strong>{price(net)}</strong>
            </div>
            <div>
              <span>{t('series.vat')}</span>
              <strong>{price(vat)}</strong>
            </div>
          </details>
          <div className="total">
            <span>{t('series.total')}</span>
            <strong>{price(total)}</strong>
          </div>
        </section>
        {unresolved && (
          <p className="schedule-notice" role="status">
            {t('series.resolve')}
          </p>
        )}
      </div>
      <StickyBar className="schedule-bar">
        <Button arrow disabled={unresolved || !included.length} onClick={() => onCheckout(checkoutDraft)}>
          {t('series.pay', { price: price(total) })}
        </Button>
      </StickyBar>
    </section>
  )
}
