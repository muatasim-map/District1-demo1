// Shared availability controls (Segment, DateStrip, Slots) and ListAvailabilityView.
import type { ReactNode } from 'react'
import { Ban, CalendarDays, CircleCheck, LockKeyhole, SlidersHorizontal, Wrench } from 'lucide-react'
import { t } from '../../i18n'
import { DATE_START, PERIODS, listAvailableSlots, timeOfDay } from '../../domain/venue'
import type { Draft, MemberRule, Period, Slot } from '../../domain/venue'
import { addDays } from '../../domain/bookings'
import { compactDate, dayMonth, price, timeRange, weekdayShort } from '../../domain/format'
import { courtLabel, minutes, periodLabel, slotLabel } from '../../ui/labels'
import { haptic } from '../../platform/haptics'

export interface SegmentOption<T> {
  value: T
  label: string
  disabled?: boolean
}

export function Segment<T extends string | number>({
  values,
  value,
  onChange,
  label,
}: {
  values: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
}) {
  return (
    <div className="schedule-segments" role="group" aria-label={label}>
      {values.map(item => (
        <button
          key={String(item.value)}
          type="button"
          aria-pressed={value === item.value}
          disabled={item.disabled}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

export function DateStrip({
  dates,
  selected,
  onPick,
  week = false,
  openCount,
}: {
  dates: string[]
  selected: string
  onPick: (date: string) => void
  week?: boolean
  openCount: (date: string) => number
}) {
  return (
    <div className={`schedule-dates ${week ? 'is-week' : ''}`} aria-label={t('avail.selectDate')}>
      {dates.map(date => (
        <button
          type="button"
          key={date}
          aria-label={dayMonth(date)}
          aria-pressed={date === selected}
          disabled={week && openCount(date) === 0}
          onClick={() => onPick(date)}
        >
          <small>{weekdayShort(date)}</small>
          <strong>{Number(date.slice(8))}</strong>
          {week && (
            <small
              className={`day-count ${openCount(date) === 0 ? (date < DATE_START ? 'past' : 'none') : openCount(date) <= 4 ? 'low' : 'ok'}`}
            >
              {openCount(date) > 0 && <i aria-hidden="true" />}
              {openCount(date) || (date < DATE_START ? '—' : t('avail.full'))}
            </small>
          )}
        </button>
      ))}
    </div>
  )
}

export function Slots({
  items,
  selected,
  onPick,
  duration,
  period,
}: {
  items: Slot[]
  selected: string
  onPick: (time: string) => void
  duration: number
  period: Period | ''
}) {
  return (
    <div className="slot-groups">
      {PERIODS.filter(group => !period || period === group).map(group => (
        <section key={group}>
          <h3>{periodLabel(group)}</h3>
          <div className="slot-grid">
            {items
              .filter(item => timeOfDay(item.time) === group)
              .map(item => {
                const on = item.time === selected
                const open = item.status === 'Available'
                const Icon = on
                  ? CircleCheck
                  : item.status === 'Booked'
                    ? Ban
                    : item.status === 'Maintenance'
                      ? Wrench
                      : item.status === 'Held'
                        ? LockKeyhole
                        : null
                return (
                  <button
                    type="button"
                    key={item.time}
                    className={`slot slot-${item.status.toLowerCase()}`}
                    disabled={!open}
                    aria-pressed={on}
                    onClick={() => {
                      haptic('select')
                      onPick(item.time)
                    }}
                  >
                    <span className="slot-row">
                      <strong>{timeRange(item.time, duration)}</strong>
                      {Icon && <Icon size={16} aria-hidden="true" />}
                    </span>
                    <span className="slot-row">
                      <span className="slot-state">
                        {on ? t('avail.selectedState') : open ? t('map.available') : slotLabel(item.status)}
                      </span>
                      {open && <b className="slot-price">{price(item.rate)}</b>}
                    </span>
                  </button>
                )
              })}
          </div>
        </section>
      ))}
    </div>
  )
}

export function ListAvailabilityView({
  draft,
  dateAnchor,
  courts,
  listCourt,
  setListCourt,
  listPeriod,
  setListPeriod,
  filters,
  setFilters,
  showCalendar,
  durations,
  member,
  onPickSlot,
}: {
  draft: Draft
  dateAnchor: string
  courts: number[]
  listCourt: 'all' | number
  setListCourt: (value: 'all' | number) => void
  listPeriod: 'All times' | Period
  setListPeriod: (value: 'All times' | Period) => void
  filters: boolean
  setFilters: (value: boolean) => void
  showCalendar: () => void
  durations: ReactNode
  member: MemberRule
  onPickSlot: (date: string, time: string, court: number) => void
}) {
  const dates = [
    dateAnchor,
    addDays(dateAnchor, 1),
    ...(draft.date !== dateAnchor && draft.date !== addDays(dateAnchor, 1) ? [draft.date] : []),
  ].sort()

  return (
    <>
      <div className="list-filters">
        <button type="button" className="pill" onClick={() => setFilters(!filters)} aria-expanded={filters}>
          <SlidersHorizontal size={14} /> {t('avail.filters')}
        </button>
        <button type="button" className="pill" onClick={showCalendar}>
          <CalendarDays size={14} /> {compactDate(draft.date)}
        </button>
        <span>
          {t('avail.listMeta', {
            court: listCourt === 'all' ? t('avail.allCourts') : courtLabel(listCourt),
            duration: minutes(draft.duration),
          })}
        </span>
      </div>
      {filters && (
        <section className="schedule-panel list-filter-panel">
          <Segment
            label={t('avail.courtFilter')}
            values={[
              { value: 'all' as const, label: t('avail.allCourts') },
              ...courts.map(index => ({ value: index, label: courtLabel(index) })),
            ]}
            value={listCourt}
            onChange={setListCourt}
          />
          {durations}
          <Segment
            label={t('avail.timeFilter')}
            values={(['All times', ...PERIODS] as const).map(value => ({ value, label: periodLabel(value) }))}
            value={listPeriod}
            onChange={setListPeriod}
          />
        </section>
      )}
      <div className="availability-list">
        {dates.map(date => {
          const items = listAvailableSlots(draft, date, listCourt, listPeriod, member)
          return (
            <section key={date}>
              <div className="schedule-heading">
                <h2>{dayMonth(date)}</h2>
                <span>{t('avail.slots', { count: items.length })}</span>
              </div>
              <div className="list-card">
                {items.map(item => {
                  const on = draft.date === date && draft.time === item.time && draft.court === item.court
                  return (
                    <button
                      type="button"
                      key={item.time + '-' + item.court}
                      aria-pressed={on}
                      onClick={() => onPickSlot(date, item.time, item.court)}
                    >
                      <span className="row-indicator">{on && <CircleCheck size={20} aria-hidden="true" />}</span>
                      <span className="row-main">
                        <strong>{timeRange(item.time, draft.duration)}</strong>
                        <small>
                          {courtLabel(item.court)} · {minutes(draft.duration)}
                        </small>
                      </span>
                      <span className="row-price">
                        <b>{price(item.rate)}</b>
                        <em className={item.member ? 'member' : ''}>
                          {on
                            ? t('avail.selectedState')
                            : item.member
                              ? t('avail.memberRate')
                              : t('avail.standardRate')}
                        </em>
                      </span>
                    </button>
                  )
                })}
              </div>
              {!items.length && <p className="muted">{t('avail.noMatch')}</p>}
            </section>
          )
        })}
      </div>
    </>
  )
}
