// Screens 15–22: availability (day, week, list), calendar, football pitch and weekly series.
// Availability rules and prices come from domain/venue; copy comes from i18n.
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Ban, CalendarDays, ChevronLeft, ChevronRight, CircleCheck, Info, LockKeyhole, Minus, Plus, Repeat2, SlidersHorizontal, Wrench, X } from 'lucide-react'
import { t, ltr } from './i18n'
import { BadmintonMapCourt, ConflictIcon, MapWatermark, OverlapHatch, PadelMapCourt, PitchSurface, RecurrenceArt, SeriesCourtMarks, SeriesCredentialArt } from './assets/illustrations/booking'
import {
  DATE_START, FOOTBALL_TIMES, FORMATS, PADEL_COURTS, PERIODS, PITCH_ZONES, VENUE, createDraft, footballZone, isClosed, overlapsFootballBlock, selectedRate, slots, timeOfDay,
} from './domain/venue'
import { compactDate, dayMonth, formatDate, monthYear, price, shortDate, timeRange, weekdayLong, weekdayShort } from './domain/format'
import { courtLabel, formatLabel, minutes, padelCourtName, periodLabel, slotLabel, sportTitle } from './ui/labels'
import { useSheetDrag } from './ui/sheetDrag'
import { haptic } from './platform/haptics'
import './booking.css'

export const bookingRoutes = ['padel-day', 'padel-week', 'padel-list', 'booking-calendar', 'badminton-day', 'football-pitch', 'repeat-weekly', 'review-weekly']
export const availabilityRoute = { padel: 'padel-day', badminton: 'badminton-day', football: 'football-pitch' }
export { slots, overlapsFootballBlock }

const dayMs = 86_400_000
const dateOf = key => new Date(key + 'T12:00:00Z')
const dateKey = date => date.toISOString().slice(0, 10)
const addDays = (date, n) => dateKey(new Date(dateOf(date).getTime() + n * dayMs))
const pitchName = (zone, format) => format === 'Full Pitch' && zone === 'north' ? t('pitch.full') : zone === 'southwest' && format === '7-a-side' ? t('pitch.south') : zone === 'north' ? t('pitch.north') : zone === 'southwest' ? t('pitch.sw') : t('pitch.se')
const courtCaption = (sport, index) => sport === 'padel' ? padelCourtName(index) : courtLabel(index)
const courtsOf = sport => Array.from({ length: VENUE[sport].courts }, (_, i) => i)

function Segment({ values, value, onChange, label }) {
  return <div className="schedule-segments" role="group" aria-label={label}>
    {values.map(item => <button key={item.value ?? item} type="button" aria-pressed={value === (item.value ?? item)} disabled={item.disabled} onClick={() => onChange(item.value ?? item)}>{item.label ?? item}</button>)}
  </div>
}

function Header({ title, detail, onBack, badge }) {
  return <header className="schedule-header"><button className="icon-button" aria-label={t('action.back')} onClick={onBack}><ArrowLeft size={17}/></button>
    <div><h1>{title}</h1>{detail && <p>{detail}</p>}</div>{badge && <span className="schedule-badge">{badge}</span>}
  </header>
}

function ActionBar({ label, summary, value, disabled, onClick }) {
  return <footer className="schedule-bar">
    {summary && <div><small>{summary}</small><strong>{value === undefined ? t('avail.selectSlot') : price(value)}</strong>{value !== undefined && <span> {t('unit.vat')}</span>}</div>}
    <button className="button primary" disabled={disabled} onClick={onClick}>{label}<ArrowRight size={16}/></button>
  </footer>
}

function DateStrip({ dates, selected, onPick, week = false, openCount }) {
  return <div className={`schedule-dates ${week ? 'is-week' : ''}`} aria-label={t('avail.selectDate')}>
    {dates.map(date => <button key={date} aria-label={dayMonth(date)} aria-pressed={date === selected} disabled={week && openCount(date) === 0} onClick={() => onPick(date)}>
      <small>{weekdayShort(date)}</small><strong>{Number(date.slice(8))}</strong>
      {week && <small className={`day-count ${openCount(date) === 0 ? (date < DATE_START ? 'past' : 'none') : openCount(date) <= 4 ? 'low' : 'ok'}`}>{openCount(date) > 0 && <i aria-hidden="true"/>}{openCount(date) || (date < DATE_START ? '—' : t('avail.full'))}</small>}
    </button>)}
  </div>
}

function Slots({ items, selected, onPick, duration, period }) {
  return <div className="slot-groups">
    {PERIODS.filter(group => !period || period === group).map(group => <section key={group}>
      <h3>{periodLabel(group)}</h3>
      <div className="slot-grid">{items.filter(item => timeOfDay(item.time) === group).map(item => {
        const on = item.time === selected
        const open = item.status === 'Available'
        const Icon = on ? CircleCheck : item.status === 'Booked' ? Ban : item.status === 'Maintenance' ? Wrench : item.status === 'Held' ? LockKeyhole : null
        return <button key={item.time} className={`slot slot-${item.status.toLowerCase()}`} disabled={!open} aria-pressed={on} onClick={() => { haptic('select'); onPick(item.time) }}>
          <span className="slot-row"><strong>{timeRange(item.time, duration)}</strong>{Icon && <Icon size={16} aria-hidden="true"/>}</span>
          <span className="slot-row"><span className="slot-state">{on ? t('avail.selectedState') : open ? t('map.available') : slotLabel(item.status)}</span>{open && <b className="slot-price">{price(item.rate)}</b>}</span>
        </button>
      })}</div>
    </section>)}
  </div>
}

function CourtMap({ draft, update }) {
  const sport = draft.sport
  const courts = courtsOf(sport)
  const blocked = index => sport === 'badminton' && index === 2
  return <section className="schedule-panel booking-map">
    <div className="schedule-heading"><h2>{t('map.' + sport)}</h2><span>{t('map.' + sport + 'Note')}</span></div>
    <div className="map-board"><MapWatermark sport={sport}/><div className="map-label"><span>{t('map.' + sport + 'Small')}</span><span>{ltr(VENUE[sport].metric)}</span></div>
      <div className={`map-courts map-${sport}`} style={{ '--columns': courts.length }}>{courts.map(index => {
        const on = draft.court === index
        return <button key={index} aria-label={courtLabel(index)} aria-pressed={on} disabled={blocked(index)} onClick={() => update({ court: index, time: '' })}>
          <span className="map-court-label"><b>{String(index + 1).padStart(2, '0')}</b>{blocked(index) ? <Wrench size={15} aria-hidden="true"/> : <small>{on ? t('map.selected') : t('map.available')}</small>}</span>
          {sport === 'padel' ? <PadelMapCourt selected={on}/> : <BadmintonMapCourt selected={on} closed={blocked(index)}/>}
          {sport === 'padel' && <span className="map-court-name">{courtCaption(sport, index)}</span>}
        </button>
      })}</div>
    </div>
    <Segment label={t('avail.courtSelector')} values={courts.map(index => ({ value: index, label: blocked(index) ? t('avail.maintShort', { court: String(index + 1).padStart(2, '0') }) : courtLabel(index), disabled: blocked(index) }))} value={draft.court} onChange={court => update({ court, time: '' })}/>
  </section>
}

function PitchMap({ draft, update }) {
  const busy = overlapsFootballBlock(draft.time, draft.duration)
  return <section className="schedule-panel booking-map">
    <div className="schedule-heading"><h2>{t('pitchMap.map')}{draft.time ? ' · ' + ltr(draft.time) : ''}</h2><span>{t('pitchMap.northArrow')}</span></div>
    {busy && <p className="schedule-notice"><Info size={16}/> {t('pitchMap.blocked')}</p>}
    <div className="pitch-board" dir="ltr">
      <PitchSurface/>
      {PITCH_ZONES.map(zone => {
        const { selectable, status } = footballZone(draft, zone)
        const className = { north: 'north', southwest: 'southwest', southeast: 'southeast' }[zone.id]
        return <button key={zone.id} className={`pitch-zone ${className} ${busy && zone.id === 'southwest' ? 'zone-booked' : ''} ${draft.format === 'Full Pitch' && zone.id === 'north' ? 'pitch-full' : ''}`} disabled={!draft.time || !selectable}
          aria-pressed={draft.zone === zone.id} onClick={() => update({ zone: zone.id })}>{zone.id === 'southeast' && !selectable && draft.time && <OverlapHatch/>}<strong>{pitchName(zone.id, draft.format)}</strong><small>{draft.time ? t('zone.' + status) : t('pitchMap.chooseTime')}</small>{busy && zone.id === 'southwest' && draft.format === '7-a-side' && <small>{t('pitchMap.reserved')}</small>}</button>
      })}
    </div><div className="slot-legend pitch-legend"><span>{t('pitchMap.legendSelected')}</span><span>{t('pitchMap.legendBlocked')}</span><span>{t('pitchMap.legendBooked')}</span></div><p className="helper muted">{t('pitchMap.illustrative')}</p>
  </section>
}

export function Calendar({ draft, onClose, onConfirm }) {
  const [picked, setPicked] = useState(draft.date)
  const [month, setMonth] = useState(draft.date.slice(0, 7) + '-01')
  const dialog = useRef(null)
  useSheetDrag(dialog, true, onClose)
  useEffect(() => { dialog.current.showModal() }, [])
  const first = dateOf(month)
  const days = Array.from({ length: 42 }, (_, i) => addDays(month, i - first.getUTCDay()))
  const changeMonth = n => setMonth(dateKey(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + n, 1, 12))))
  const weekdays = days.slice(0, 7)
  const base = draft.sport === 'padel' ? 200 : VENUE[draft.sport].base
  return <dialog ref={dialog} className="calendar-sheet" onCancel={event => { event.preventDefault(); onClose() }} aria-labelledby="calendar-title">
    <div className="sheet-handle" aria-hidden="true"/>
    <button className="icon-button calendar-close" aria-label={t('calendar.close')} onClick={onClose}><X size={16}/></button>
    <p className="eyebrow">{draft.sport === 'football' ? sportTitle('football') : t('sport.name.' + draft.sport)} · {draft.sport === 'football' ? formatLabel(draft.format) : courtLabel(draft.court)} · {minutes(draft.duration)}</p>
    <div className="schedule-heading calendar-heading"><h2 id="calendar-title">{monthYear(month)}</h2>
      <div className="calendar-arrows"><button className="icon-button" aria-label={t('calendar.prev')} onClick={() => changeMonth(-1)}><ChevronLeft size={16}/></button><button className="icon-button" aria-label={t('calendar.next')} onClick={() => changeMonth(1)}><ChevronRight size={16}/></button></div></div>
    <div className="calendar-grid" aria-label={t('calendar.dates')}>
      {weekdays.map(day => <span key={day}>{weekdayShort(day)}</span>)}
      {days.map(day => {
        const unavailable = day < DATE_START || isClosed(day)
        return <button key={day} disabled={unavailable} className={`${day.slice(0, 7) !== month.slice(0, 7) ? 'other-month' : ''} ${isClosed(day) ? 'closed-date' : ''}`} aria-label={unavailable ? t('calendar.unavailable', { date: dayMonth(day) }) : dayMonth(day)} aria-pressed={picked === day} onClick={() => setPicked(day)}>
          <strong>{Number(day.slice(8))}</strong>{isClosed(day) ? <small>{t('slot.maint')}</small> : !unavailable && day.slice(0, 7) === month.slice(0, 7) && <small>{base}</small>}
        </button>
      })}
    </div>
    <p className="calendar-legend">{t('calendar.legend')} <span>{t('calendar.rates')}</span></p><button className="button primary" onClick={() => onConfirm(picked)}>{t('calendar.confirm', { date: compactDate(picked) })} <ArrowRight size={16}/></button>
  </dialog>
}

function makeSeries(draft, count) {
  return Array.from({ length: count }, (_, index) => {
    const date = addDays(draft.date, index * 7)
    return { id: date, date, time: draft.time, court: draft.court, skipped: false }
  })
}

function SeriesSetup({ draft, count, setCount, onBack, onReview }) {
  const [custom, setCustom] = useState(false)
  const dates = makeSeries(draft, count)
  const range = timeRange(draft.time, draft.duration)
  return <section className="schedule-page series-page"><Header title={t('series.title')} detail={`${sportTitle(draft.sport)} · ${range}`} onBack={onBack}/>
    <div className="schedule-main">
      <div className="series-intro"><RecurrenceArt/><div><h2>{t('series.heading')}</h2><p className="muted">{t('series.detail')}</p></div></div>
      <div className="series-card"><SeriesCourtMarks/><div className="series-card-top"><div><p className="eyebrow">{sportTitle('padel')}</p><h2>{courtLabel(draft.court)} · {padelCourtName(draft.court)}</h2></div><span className="series-pill">{t('series.weeklyBadge')}</span></div>
        <dl className="series-facts"><div><dt>{t('series.day')}</dt><dd>{weekdayLong(draft.date)}</dd></div><div><dt>{t('series.time')}</dt><dd>{ltr(range)}</dd></div><div><dt>{t('series.durationLabel')}</dt><dd>{minutes(draft.duration)}</dd></div></dl></div>
      <div className="schedule-panel series-config"><div className="series-range"><span>{t('series.start')}<strong>{shortDate(draft.date)}</strong></span><span>{t('series.end')}<strong>{shortDate(dates.at(-1).date)}</strong></span></div><div className="schedule-heading"><div><h2>{t('series.count')}</h2><span className="helper muted">{t('series.upTo')}</span></div><div className="stepper">
        <button className="icon-button" aria-label={t('series.less')} disabled={count <= 2} onClick={() => setCount(count - 1)}><Minus size={16}/></button>
        <strong aria-live="polite">{count}</strong><button className="icon-button" aria-label={t('series.more')} disabled={count >= 12} onClick={() => setCount(count + 1)}><Plus size={16}/></button></div></div>
        <Segment label={t('series.weeksLabel')} values={[2, 4, 8].map(value => ({ value, label: t('series.weeks', { count: value }) })).concat({ value: 'custom', label: t('series.custom') })} value={custom || ![2, 4, 8].includes(count) ? 'custom' : count} onChange={value => { setCustom(value === 'custom'); if (value !== 'custom') setCount(value) }}/>
        {(custom || ![2, 4, 8].includes(count)) && <label className="series-custom">{t('series.customLabel')} <select value={count} onChange={event => setCount(Number(event.target.value))}>{Array.from({ length: 11 }, (_, index) => <option key={index + 2} value={index + 2}>{index + 2}</option>)}</select></label>}
      </div>
      <section className="schedule-panel"><div className="schedule-heading"><h2>{t('series.schedule')}</h2><span>{t('series.sessions', { count })}</span></div><ol className="series-dates">{dates.map((item, i) => <li key={item.id} className={i === 0 ? 'first' : ''}><span>{shortDate(item.date)}</span><span>{timeRange(item.time, draft.duration)}</span></li>)}</ol></section>
    </div>
    <ActionBar label={t('series.check')} onClick={() => onReview(dates)}/>
  </section>
}

function SeriesReview({ draft, series, setSeries, member, seriesRef, onBack, onCheckout }) {
  const [edit, setEdit] = useState(null)
  const options = (item, court = item.court) => slots({ ...draft, date: item.date, court }, member).filter(slot => slot.status === 'Available')
  const reviewed = series.map(item => ({ ...item, slot: options(item).find(slot => slot.time === item.time && slot.status === 'Available') }))
  const included = reviewed.filter(item => !item.skipped && item.slot)
  const total = included.reduce((sum, item) => sum + item.slot.rate, 0)
  const net = Math.round(total / 1.15 * 100) / 100
  const vat = Math.round((total - net) * 100) / 100
  const unresolved = reviewed.some(item => !item.skipped && !item.slot)
  const change = (id, values) => setSeries(old => old.map(item => item.id === id ? { ...item, ...values } : item))
  return <section className="schedule-page series-page"><Header title={t('series.review')} onBack={onBack}/>
    <div className="schedule-main">
      <div className="series-card review-card"><SeriesCredentialArt/><button className="pill" onClick={onBack}>{t('action.edit')}</button><p className="eyebrow">{sportTitle('padel')} · {courtLabel(draft.court)}</p><h2>{t('series.every', { day: weekdayLong(draft.date) })}</h2><p>{t('series.perSession', { range: timeRange(draft.time, draft.duration), count: draft.duration })}</p></div>
      <div className="series-notice"><Repeat2 size={16}/><span>{t('series.excluded')}</span><b>{ltr(seriesRef)}</b></div><section className="schedule-panel"><div className="schedule-heading"><h2>{t('series.availability')}</h2><span>{t('series.ofAvailable', { count: included.length, total: series.length })}</span></div>
        <div className="series-occurrences">{reviewed.map(item => <article key={item.id} className={`series-occurrence ${!item.slot && !item.skipped ? 'has-conflict' : item.skipped ? 'is-skipped' : 'is-ok'}`}>
          {!item.slot && !item.skipped && <ConflictIcon/>}<div><strong>{formatDate(item.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</strong><span className={item.skipped ? 'muted' : item.slot ? 'available' : 'held'}>{item.skipped ? t('series.skipped') : item.slot ? t('series.available') : t('series.unavailable')} · {timeRange(item.time, draft.duration)} · {courtLabel(item.court)}</span></div>
          <b>{item.skipped || !item.slot ? '—' : price(item.slot.rate)}</b>
          {!item.slot && !item.skipped && <div className="occurrence-actions">
            <button className="button secondary" onClick={() => setEdit(edit?.id === item.id && edit.mode === 'time' ? null : { id: item.id, mode: 'time' })}>{t('series.anotherTime')}</button>
            <button className="button secondary" onClick={() => setEdit(edit?.id === item.id && edit.mode === 'court' ? null : { id: item.id, mode: 'court' })}>{t('series.changeCourt')}</button>
            <button className="button secondary" onClick={() => { change(item.id, { skipped: true }); setEdit(null) }}>{t('series.skip')}</button>
          </div>}
          {item.skipped && <button className="occurrence-undo text-link" onClick={() => change(item.id, { skipped: false })}>{t('series.undo')}</button>}
          {edit?.id === item.id && <div className="occurrence-actions">{edit.mode === 'time' ? (
            options(item).length ? options(item).map(slot => <button key={slot.time} className="button secondary" onClick={() => { change(item.id, { time: slot.time }); setEdit(null) }}>{timeRange(slot.time, draft.duration)} · {price(slot.rate)}</button>) : <p className="muted">{t('series.noTimes')}</p>
          ) : (() => {
            const alternatives = PADEL_COURTS.map((_, court) => court).filter(court => court !== item.court && options(item, court).some(slot => slot.time === item.time))
            return alternatives.length ? alternatives.map(court => <button key={court} className="button secondary" onClick={() => { change(item.id, { court }); setEdit(null) }}>{courtLabel(court)}</button>) : <p className="muted">{t('series.noCourt')}</p>
          })()}</div>}
        </article>)}</div>
      </section>
      <section className="schedule-panel series-finance"><div className="schedule-heading"><h2>{t('series.finance')}</h2><span>{t('series.vatIncluded')}</span></div><div><span>{t('series.included')}</span><strong>{included.length}</strong></div><div><span>{t('series.skippedCount')}</span><strong>{series.filter(item => item.skipped).length}</strong></div><details className="vat-breakdown"><summary>{t('series.breakdown')}</summary><div><span>{t('series.subtotal')}</span><strong>{price(net)}</strong></div><div><span>{t('series.vat')}</span><strong>{price(vat)}</strong></div></details><div className="total"><span>{t('series.total')}</span><strong>{price(total)}</strong></div></section>
      {unresolved && <p className="schedule-notice" role="status">{t('series.resolve')}</p>}
    </div>
    <ActionBar label={t('series.pay', { price: price(total) })} disabled={unresolved || !included.length}
      onClick={() => onCheckout({ sport: 'padel', title: 'padel', sessions: included.map(item => ({ date: item.date, time: item.time, duration: draft.duration, court: item.court, amount: item.slot.rate })) })}/>
  </section>
}

export function BookingScreens({ route, go, start, member, onCheckout, recovery, seriesRef = 'SR-1001' }) {
  const sportFromRoute = route === 'football-pitch' ? 'football' : route === 'badminton-day' ? 'badminton' : 'padel'
  const [draft, setDraft] = useState(() => createDraft(start?.sport ?? sportFromRoute, start?.court ?? 0))
  const [origin, setOrigin] = useState(availabilityRoute[draft.sport])
  const [repeatOrigin, setRepeatOrigin] = useState('padel-day')
  const [dateAnchor, setDateAnchor] = useState(draft.date)
  const [week, setWeek] = useState(() => addDays(draft.date, -dateOf(draft.date).getUTCDay()))
  const [period, setPeriod] = useState('')
  const [filters, setFilters] = useState(false)
  const [listCourt, setListCourt] = useState('all')
  const [listPeriod, setListPeriod] = useState('All times')
  const [count, setCount] = useState(4)
  const [series, setSeries] = useState([])
  useEffect(() => { if (start) setDraft(createDraft(start.sport, start.court)) }, [start])
  useEffect(() => { if (recovery) setDraft(old => ({ ...old, time: recovery.time, zone: '' })) }, [recovery])
  const update = values => setDraft(old => ({ ...old, ...values }))
  const active = route === 'booking-calendar' ? origin : route
  const football = draft.sport === 'football'
  const courts = courtsOf(draft.sport)
  const pickDate = date => {
    if (date !== draft.date) update({ date, time: '', zone: '' })
    setWeek(addDays(date, -dateOf(date).getUTCDay()))
    if (date < dateAnchor || date > addDays(dateAnchor, 4)) setDateAnchor(date)
  }
  const closeCalendar = () => {
    if (history.state?.from === origin) history.back()
    else go(origin, true)
  }
  const chooseDuration = duration => update({ duration, zone: '' })
  const showCalendar = () => { setOrigin(active); go('booking-calendar') }
  const estimated = selectedRate(draft, member)
  const memberDay = typeof member === 'function' ? member(draft.date) : Boolean(member)
  const summary = `${football ? formatLabel(draft.format) : courtLabel(draft.court)} · ${compactDate(draft.date)}${draft.time ? ' · ' + timeRange(draft.time, draft.duration) : ''}${memberDay && draft.time ? ' · ' + t('avail.memberNote') : ''}`
  const checkout = () => {
    if (estimated === undefined) return
    const alternatives = football ? [] : slots(draft, member).filter(item => item.status === 'Available' && item.time > draft.time).slice(0, 2)
    onCheckout({ sport: draft.sport, alternatives, title: draft.sport, sessions: [{ date: draft.date, time: draft.time, duration: draft.duration, court: draft.court, amount: estimated, ...(football ? { format: draft.format, zone: draft.zone } : {}) }] })
  }
  const repeat = () => { setSeries([]); setRepeatOrigin(active); go('repeat-weekly') }
  if ((route === 'repeat-weekly' || route === 'review-weekly') && !draft.time) return <section className="schedule-page"><Header title={t('series.title')} onBack={() => go('padel-day')}/><div className="schedule-main"><p className="muted">{t('series.empty')}</p><button className="button primary" onClick={() => go('padel-day')}>{t('series.chooseTime')}</button></div></section>
  if (route === 'repeat-weekly') return <SeriesSetup {...{ draft, count, setCount }} onBack={() => go(repeatOrigin)} onReview={dates => { setSeries(old => dates.map(item => old.find(previous => previous.id === item.id && previous.time === item.time) ?? item)); go('review-weekly') }}/>
  if (route === 'review-weekly') return <SeriesReview {...{ draft, series, setSeries, member, onCheckout, seriesRef }} onBack={() => go('repeat-weekly')}/>

  const weekMode = active === 'padel-week'
  const listMode = active === 'padel-list'
  const calendarButton = <button className="calendar-link" onClick={showCalendar}><CalendarDays size={15}/> {t('avail.fullCalendar')}</button>
  const durations = <Segment label={t('avail.sessionDuration')} values={[60, 90].map(value => ({ value, label: minutes(value) }))} value={draft.duration} onChange={chooseDuration}/>
  const repeatButton = draft.sport === 'padel' && estimated !== undefined && <button className="repeat-button" onClick={repeat}><span className="repeat-icon"><Repeat2 size={18}/></span><span><strong>{t('avail.repeat')}</strong><small>{t('avail.repeatDetail')}</small></span><ChevronRight size={17}/></button>
  const listSlots = date => (listCourt === 'all' ? courts : [listCourt])
    .flatMap(court => slots({ ...draft, date, court }, member).filter(item => item.status === 'Available' && (listPeriod === 'All times' || timeOfDay(item.time) === listPeriod)).map(item => ({ ...item, court })))
    .sort((a, b) => a.time.localeCompare(b.time) || a.court - b.court)
  const chooseAnotherSport = () => { if (history.state?.from === draft.sport) history.back(); else go(draft.sport) }
  const memberBadge = typeof member === 'function' ? member(draft.date) : member
  return <section className={`schedule-page ${weekMode ? 'weekly-page' : ''}`}>
    <Header title={football ? sportTitle('football') : t('sport.name.' + draft.sport)} detail={t('app.place')} badge={football ? t('avail.configurable') : memberBadge ? t('avail.arenaPro') : null} onBack={chooseAnotherSport}/>
    <div className="schedule-main">
      {draft.sport === 'padel' && <Segment label={t('avail.view')} values={[{ value: 'padel-day', label: t('avail.day') }, { value: 'padel-week', label: t('avail.week') }, { value: 'padel-list', label: t('avail.list') }]} value={active} onChange={go}/>}
      {!listMode && <section className="date-section"><div className="schedule-heading">
        <h2>{weekMode ? compactDate(week) + ' – ' + compactDate(addDays(week, 6)) : monthYear(draft.date)}</h2>{calendarButton}
      </div>
        {weekMode && <div className="week-controls"><button className="icon-button" aria-label={t('avail.prevWeek')} onClick={() => setWeek(addDays(week, -7))}><ChevronLeft size={16}/></button><span>{monthYear(week)}</span><button className="icon-button" aria-label={t('avail.nextWeek')} onClick={() => setWeek(addDays(week, 7))}><ChevronRight size={16}/></button></div>}
        <DateStrip dates={Array.from({ length: weekMode ? 7 : 5 }, (_, i) => addDays(weekMode ? week : dateAnchor, i))} selected={draft.date} onPick={pickDate} week={weekMode} openCount={date => slots({ ...draft, date }, member).filter(slot => slot.status === 'Available').length}/>
      </section>}
      {football ? <>
        <section><div className="schedule-heading"><h2>{t('avail.selectTime')}</h2>{durations}</div><Segment label={t('avail.footballTime')} values={FOOTBALL_TIMES.map(value => ({ value, label: timeRange(value, draft.duration) }))} value={draft.time} onChange={time => update({ time, zone: '' })}/></section>
        <section><div className="schedule-heading"><h2>{t('avail.format')}</h2></div><Segment label={t('avail.formatLabel')} values={FORMATS.map(value => ({ value, label: formatLabel(value) }))} value={draft.format} onChange={format => update({ format, zone: '' })}/></section>
        <PitchMap {...{ draft, update }}/>
      </> : listMode ? <>
        <div className="list-filters"><button className="pill" onClick={() => setFilters(!filters)} aria-expanded={filters}><SlidersHorizontal size={14}/> {t('avail.filters')}</button><button className="pill" onClick={showCalendar}><CalendarDays size={14}/> {compactDate(draft.date)}</button><span>{t('avail.listMeta', { court: listCourt === 'all' ? t('avail.allCourts') : courtLabel(listCourt), duration: minutes(draft.duration) })}</span></div>
        {filters && <section className="schedule-panel list-filter-panel"><Segment label={t('avail.courtFilter')} values={[{ value: 'all', label: t('avail.allCourts') }, ...courts.map(index => ({ value: index, label: courtLabel(index) }))]} value={listCourt} onChange={setListCourt}/>{durations}<Segment label={t('avail.timeFilter')} values={['All times', ...PERIODS].map(value => ({ value, label: periodLabel(value) }))} value={listPeriod} onChange={setListPeriod}/></section>}
        <div className="availability-list">{[dateAnchor, addDays(dateAnchor, 1), ...(draft.date !== dateAnchor && draft.date !== addDays(dateAnchor, 1) ? [draft.date] : [])].sort().map(date => <section key={date}><div className="schedule-heading"><h2>{dayMonth(date)}</h2><span>{t('avail.slots', { count: listSlots(date).length })}</span></div>
          <div className="list-card">{listSlots(date).map(item => { const on = draft.date === date && draft.time === item.time && draft.court === item.court
            return <button key={item.time + '-' + item.court} aria-pressed={on} onClick={() => { update({ date, time: item.time, court: item.court }); setWeek(addDays(date, -dateOf(date).getUTCDay())) }}><span className="row-indicator">{on && <CircleCheck size={20} aria-hidden="true"/>}</span><span className="row-main"><strong>{timeRange(item.time, draft.duration)}</strong><small>{courtLabel(item.court)} · {minutes(draft.duration)}</small></span><span className="row-price"><b>{price(item.rate)}</b><em className={item.member ? 'member' : ''}>{on ? t('avail.selectedState') : item.member ? t('avail.memberRate') : t('avail.standardRate')}</em></span></button> })}</div>
          {!listSlots(date).length && <p className="muted">{t('avail.noMatch')}</p>}
        </section>)}</div>
      </> : <>
        {weekMode && <section><div className="schedule-heading"><h2>{dayMonth(draft.date)}</h2></div><div className="period-cards" role="group" aria-label={t('avail.timeOfDay')}>{PERIODS.map(value => {
          const open = slots(draft, member).filter(slot => slot.status === 'Available' && timeOfDay(slot.time) === value).length
          return <button key={value} aria-pressed={period === value} onClick={() => setPeriod(value === period ? '' : value)}><span><b>{periodLabel(value)}</b><i className={open === 0 ? 'none' : open === 1 ? 'low' : 'ok'}/></span><small>{open === 0 ? t('avail.full') : open === 1 ? t('avail.left', { count: open }) : t('avail.open', { count: open })}</small></button>
        })}</div></section>}
        {weekMode && <Segment label={t('avail.selectCourt')} values={courts.map(index => ({ value: index, label: courtLabel(index) + ' · ' + courtCaption(draft.sport, index) }))} value={draft.court} onChange={court => update({ court, time: '' })}/>}
        <section><div className="schedule-heading"><h2>{t('avail.duration')}</h2><span>{t('avail.ratesVat')}</span></div>{durations}</section>
        {!weekMode && <><CourtMap {...{ draft, update }}/><div className="slot-legend"><span>{t('avail.selectedState')}</span><span>{t('avail.legendAvailable')}</span><span>{t('avail.legendHeld')}</span><span>{t('avail.legendBooked')}</span></div></>}
        <Slots items={slots(draft, member)} selected={draft.time} onPick={time => update({ time })} duration={draft.duration} period={weekMode ? period : ''}/>
      </>}
      {repeatButton}
    </div>
    <ActionBar label={t('action.continue')} summary={summary} value={estimated} disabled={estimated === undefined} onClick={checkout}/>
    {route === 'booking-calendar' && <Calendar draft={draft} onClose={closeCalendar} onConfirm={date => { pickDate(date); if (listMode) setDateAnchor(date); closeCalendar() }}/>}
  </section>
}
