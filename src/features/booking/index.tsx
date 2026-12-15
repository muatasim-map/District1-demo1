// Screens 15–22: availability (day, week, list), calendar, football pitch and weekly series.
import { useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, Repeat2 } from 'lucide-react'
import { t, ltr } from '../../i18n'
import {
  FOOTBALL_TIMES,
  FORMATS,
  PERIODS,
  VENUE,
  createDraft,
  selectedRate,
  slots,
  switchCourtSlot,
  timeOfDay,
} from '../../domain/venue'
import type { Draft, MemberRule, Period, Sport } from '../../domain/venue'
import { addDays } from '../../domain/bookings'
import type { CheckoutDraft, SeriesItem } from '../../domain/bookings'
import { compactDate, dayMonth, monthYear, price, timeRange } from '../../domain/format'
import { courtLabel, formatLabel, minutes, padelCourtName, periodLabel, sportTitle } from '../../ui/labels'
import { backTarget, routesIn } from '../../navigation/routes'
import { Button, PageHeader, StickyBar } from '../../ui/kit'
import { haptic } from '../../platform/haptics'
import { Calendar } from './CalendarSheet'
import { CourtMap, PitchMap } from './CourtPitchMaps'
import { DateStrip, ListAvailabilityView, Segment, Slots } from './ListAvailabilityView'
import { SeriesReview, SeriesSetup } from './SeriesScreens'
import '../../booking.css'

export const bookingRoutes = routesIn('booking')
export const availabilityRoute: Record<Sport, string> = {
  padel: 'padel-day',
  badminton: 'badminton-day',
  football: 'football-pitch',
}

const dateOf = (key: string) => new Date(key + 'T12:00:00Z')
const courtCaption = (sport: Sport, index: number) => (sport === 'padel' ? padelCourtName(index) : courtLabel(index))
const courtsOf = (sport: Sport) => Array.from({ length: VENUE[sport].courts }, (_, i) => i)

export function BookingScreens({
  route,
  go,
  start,
  member,
  onCheckout,
  recovery,
  seriesRef,
}: {
  route: string
  go: (name: string, replace?: boolean) => void
  start: { sport: Sport; court: number } | null
  member: MemberRule
  onCheckout: (selection: CheckoutDraft) => void
  recovery: { time: string } | null
  seriesRef: string
}) {
  const sportFromRoute: Sport = route.startsWith('badminton')
    ? 'badminton'
    : route.startsWith('football')
      ? 'football'
      : 'padel'
  const initDraft = (sport: Sport, court = 0) =>
    sport === 'football' ? { ...createDraft(sport, court), time: FOOTBALL_TIMES[0] } : createDraft(sport, court)

  const [draft, setDraft] = useState<Draft>(() => initDraft(start?.sport ?? sportFromRoute, start?.court ?? 0))
  const [origin, setOrigin] = useState(availabilityRoute[draft.sport])
  const [repeatOrigin, setRepeatOrigin] = useState('padel-day')
  const [dateAnchor, setDateAnchor] = useState(draft.date)
  const [week, setWeek] = useState(() => addDays(draft.date, -dateOf(draft.date).getUTCDay()))
  const [period, setPeriod] = useState<Period | ''>('')
  const [filters, setFilters] = useState(false)
  const [listCourt, setListCourt] = useState<'all' | number>('all')
  const [listPeriod, setListPeriod] = useState<'All times' | Period>('All times')
  const [count, setCount] = useState(4)
  const [series, setSeries] = useState<SeriesItem[]>([])
  const [courtNotice, setCourtNotice] = useState<{ time: string; court: number; nextTime: string } | null>(null)
  const [prevStart, setPrevStart] = useState(start)
  if (start && start !== prevStart) {
    setPrevStart(start)
    setDraft(initDraft(start.sport, start.court))
    setCourtNotice(null)
  }
  const [prevRecovery, setPrevRecovery] = useState(recovery)
  if (recovery && recovery !== prevRecovery) {
    setPrevRecovery(recovery)
    setDraft(old => ({ ...old, time: recovery.time, zone: '' }))
  }

  const update = (values: Partial<Draft>) => setDraft(old => ({ ...old, ...values }))

  const selectCourt = (nextCourt: number) => {
    if (nextCourt === draft.court) return
    haptic('select')
    const result = switchCourtSlot(draft, nextCourt, member)
    setDraft(result.draft)
    setCourtNotice(result.notice)
  }

  const active = route === 'booking-calendar' ? origin : route
  const football = draft.sport === 'football'
  const courts = courtsOf(draft.sport)
  const pickDate = (date: string) => {
    if (date !== draft.date) {
      update({ date, time: football ? FOOTBALL_TIMES[0] : '', zone: '' })
      setCourtNotice(null)
    }
    setWeek(addDays(date, -dateOf(date).getUTCDay()))
    if (date < dateAnchor || date > addDays(dateAnchor, 4)) setDateAnchor(date)
  }
  const closeCalendar = () => go(origin, true)
  const chooseDuration = (duration: number) => update({ duration, zone: '' })
  const showCalendar = () => {
    setOrigin(active)
    go('booking-calendar')
  }
  const estimated = selectedRate(draft, member)
  const memberDay = typeof member === 'function' ? member(draft.date) : Boolean(member)
  const summary = football
    ? `${compactDate(draft.date)}${draft.time ? ' · ' + ltr(draft.time) : ''} · ${formatLabel(draft.format)}${draft.zone ? ' · ' + t('pitch.' + draft.zone) : ''}`
    : `${compactDate(draft.date)}${draft.time ? ' · ' + ltr(draft.time) : ''} · ${courtLabel(draft.court)}`

  const checkout = () => {
    if (estimated === undefined) return
    const alternatives = football
      ? []
      : slots(draft, member)
          .filter(item => item.status === 'Available' && item.time > draft.time)
          .slice(0, 2)
    onCheckout({
      sport: draft.sport,
      alternatives,
      title: draft.sport,
      sessions: [
        {
          date: draft.date,
          time: draft.time,
          duration: draft.duration,
          court: draft.court,
          amount: estimated,
          ...(football && draft.zone ? { format: draft.format, zone: draft.zone } : {}),
        },
      ],
    })
  }

  const repeat = () => {
    setSeries([])
    setRepeatOrigin(active)
    go('repeat-weekly')
  }

  if ((route === 'repeat-weekly' || route === 'review-weekly') && !draft.time) {
    return (
      <section className="schedule-page">
        <PageHeader className="schedule-header" title={t('series.title')} back={() => go('padel-day')} iconSize={17} />
        <div className="schedule-main">
          <p className="muted">{t('series.empty')}</p>
          <Button onClick={() => go('padel-day')}>{t('series.chooseTime')}</Button>
        </div>
      </section>
    )
  }
  if (route === 'repeat-weekly') {
    return (
      <SeriesSetup
        draft={draft}
        count={count}
        setCount={setCount}
        onBack={() => go(repeatOrigin)}
        onReview={dates => {
          setSeries(old =>
            dates.map(item => old.find(previous => previous.id === item.id && previous.time === item.time) ?? item)
          )
          go('review-weekly')
        }}
      />
    )
  }
  if (route === 'review-weekly') {
    return (
      <SeriesReview
        draft={draft}
        series={series}
        setSeries={setSeries}
        member={member}
        onCheckout={onCheckout}
        seriesRef={seriesRef}
        onBack={() => go('repeat-weekly')}
      />
    )
  }

  const weekMode = active === 'padel-week'
  const listMode = active === 'padel-list'
  const calendarButton = (
    <button type="button" className="calendar-link" onClick={showCalendar}>
      <CalendarDays size={15} /> {t('avail.fullCalendar')}
    </button>
  )
  const durations = (
    <Segment
      label={t('avail.sessionDuration')}
      values={[60, 90].map(value => ({ value, label: minutes(value) }))}
      value={draft.duration}
      onChange={chooseDuration}
    />
  )
  const repeatButton =
    draft.sport === 'padel' && estimated !== undefined ? (
      <button type="button" className="repeat-button" onClick={repeat}>
        <span className="repeat-icon">
          <Repeat2 size={18} />
        </span>
        <span>
          <strong>{t('avail.repeat')}</strong>
          <small>{t('avail.repeatDetail')}</small>
        </span>
        <ChevronRight size={17} />
      </button>
    ) : null

  const chooseAnotherSport = () => go(backTarget(active, draft.sport))
  const memberBadge = typeof member === 'function' ? member(draft.date) : member

  return (
    <section className={`schedule-page ${weekMode ? 'weekly-page' : ''}`}>
      <PageHeader
        className="schedule-header"
        title={football ? sportTitle('football') : t('sport.name.' + draft.sport)}
        subtitle={t('app.place')}
        back={chooseAnotherSport}
        iconSize={17}
        right={
          football || memberBadge ? (
            <span className="schedule-badge">{football ? t('avail.configurable') : t('avail.arenaPro')}</span>
          ) : undefined
        }
      />
      <div className="schedule-main">
        {draft.sport === 'padel' && (
          <div className="view-tabs" role="tablist" aria-label={t('avail.view')}>
            {[
              ['padel-day', t('avail.day')],
              ['padel-week', t('avail.week')],
              ['padel-list', t('avail.list')],
            ].map(([name, label]) => (
              <button type="button" key={name} role="tab" aria-selected={active === name} onClick={() => go(name)}>
                {label}
              </button>
            ))}
          </div>
        )}
        {memberDay && (
          <p className="member-rate-banner">
            <strong>{t('avail.arenaPro')}</strong> · {t('avail.memberNote')}
          </p>
        )}
        {!listMode && (
          <section className="date-section">
            <div className="schedule-heading">
              <h2>{weekMode ? compactDate(week) + ' – ' + compactDate(addDays(week, 6)) : monthYear(draft.date)}</h2>
              {calendarButton}
            </div>
            {weekMode && (
              <div className="week-controls">
                <button
                  type="button"
                  className="icon-button"
                  aria-label={t('avail.prevWeek')}
                  onClick={() => setWeek(addDays(week, -7))}
                >
                  <ChevronLeft size={16} />
                </button>
                <span>{monthYear(week)}</span>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={t('avail.nextWeek')}
                  onClick={() => setWeek(addDays(week, 7))}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
            <DateStrip
              dates={Array.from({ length: weekMode ? 7 : 5 }, (_, i) => addDays(weekMode ? week : dateAnchor, i))}
              selected={draft.date}
              onPick={pickDate}
              week={weekMode}
              openCount={date => slots({ ...draft, date }, member).filter(slot => slot.status === 'Available').length}
            />
          </section>
        )}
        {football ? (
          <>
            <section>
              <div className="schedule-heading">
                <h2>{t('avail.selectTime')}</h2>
                {durations}
              </div>
              <Segment
                label={t('avail.footballTime')}
                values={FOOTBALL_TIMES.map(value => ({ value, label: timeRange(value, draft.duration) }))}
                value={draft.time}
                onChange={time => update({ time, zone: '' })}
              />
            </section>
            <section>
              <div className="schedule-heading">
                <h2>{t('avail.format')}</h2>
              </div>
              <Segment
                label={t('avail.formatLabel')}
                values={FORMATS.map(value => ({ value, label: formatLabel(value) }))}
                value={draft.format}
                onChange={format => update({ format, zone: '' })}
              />
            </section>
            <PitchMap draft={draft} update={update} />
          </>
        ) : listMode ? (
          <ListAvailabilityView
            draft={draft}
            dateAnchor={dateAnchor}
            courts={courts}
            listCourt={listCourt}
            setListCourt={setListCourt}
            listPeriod={listPeriod}
            setListPeriod={setListPeriod}
            filters={filters}
            setFilters={setFilters}
            showCalendar={showCalendar}
            durations={durations}
            member={member}
            onPickSlot={(date, time, court) => {
              update({ date, time, court })
              setWeek(addDays(date, -dateOf(date).getUTCDay()))
            }}
          />
        ) : (
          <>
            {weekMode && (
              <section>
                <div className="schedule-heading">
                  <h2>{dayMonth(draft.date)}</h2>
                </div>
                <div className="period-cards" role="group" aria-label={t('avail.timeOfDay')}>
                  {PERIODS.map(value => {
                    const open = slots(draft, member).filter(
                      slot => slot.status === 'Available' && timeOfDay(slot.time) === value
                    ).length
                    return (
                      <button
                        type="button"
                        key={value}
                        aria-pressed={period === value}
                        onClick={() => setPeriod(value === period ? '' : value)}
                      >
                        <span>
                          <b>{periodLabel(value)}</b>
                          <i className={open === 0 ? 'none' : open === 1 ? 'low' : 'ok'} />
                        </span>
                        <small>
                          {open === 0
                            ? t('avail.full')
                            : open === 1
                              ? t('avail.left', { count: open })
                              : t('avail.open', { count: open })}
                        </small>
                      </button>
                    )
                  })}
                </div>
              </section>
            )}
            {weekMode && (
              <Segment
                label={t('avail.selectCourt')}
                values={courts.map(index => ({
                  value: index,
                  label: courtLabel(index) + ' · ' + courtCaption(draft.sport, index),
                }))}
                value={draft.court}
                onChange={selectCourt}
              />
            )}
            <section>
              <div className="schedule-heading">
                <h2>{t('avail.duration')}</h2>
                <span>{t('avail.ratesVat')}</span>
              </div>
              {durations}
            </section>
            {!weekMode && (
              <>
                <CourtMap
                  draft={draft}
                  member={member}
                  onPickCourt={selectCourt}
                  courtNotice={courtNotice}
                  onPickNextTime={time => {
                    update({ time })
                    setCourtNotice(null)
                  }}
                />
                <div className="slot-legend">
                  <span>{t('avail.selectedState')}</span>
                  <span>{t('avail.legendAvailable')}</span>
                  <span>{t('avail.legendHeld')}</span>
                  <span>{t('avail.legendBooked')}</span>
                </div>
              </>
            )}
            <Slots
              items={slots(draft, member)}
              selected={draft.time}
              onPick={time => {
                update({ time })
                setCourtNotice(null)
              }}
              duration={draft.duration}
              period={weekMode ? period : ''}
            />
          </>
        )}
        {repeatButton}
      </div>
      <StickyBar
        className="schedule-bar"
        summary={
          <div>
            <small>{summary}</small>
            <strong>{estimated === undefined ? t('avail.selectSlot') : price(estimated)}</strong>
            {estimated !== undefined && <span> {t('unit.vat')}</span>}
          </div>
        }
      >
        <Button arrow disabled={estimated === undefined} onClick={checkout}>
          {t('action.continue')}
        </Button>
      </StickyBar>
      {route === 'booking-calendar' && (
        <Calendar
          draft={draft}
          onClose={closeCalendar}
          onConfirm={date => {
            pickDate(date)
            closeCalendar()
          }}
        />
      )}
    </section>
  )
}
