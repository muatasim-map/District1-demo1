// 18 · Full Calendar bottom sheet with drag-to-dismiss.
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { t } from '../../i18n'
import { DATE_START, VENUE, isClosed } from '../../domain/venue'
import type { FootballFormat, Sport } from '../../domain/venue'
import { addDays } from '../../domain/bookings'
import { compactDate, dayMonth, monthYear, weekdayShort } from '../../domain/format'
import { courtLabel, formatLabel, minutes, sportTitle } from '../../ui/labels'
import { Button } from '../../ui/kit'
import { useSheetDrag } from '../../ui/sheetDrag'

const dateOf = (key: string) => new Date(key + 'T12:00:00Z')
const dateKey = (date: Date) => date.toISOString().slice(0, 10)

export function Calendar({
  draft,
  onClose,
  onConfirm,
}: {
  draft: { sport: Sport; format?: FootballFormat; court: number; duration: number; date: string }
  onClose: () => void
  onConfirm: (date: string) => void
}) {
  const [picked, setPicked] = useState(draft.date)
  const [month, setMonth] = useState(draft.date.slice(0, 7) + '-01')
  const dialog = useRef<HTMLDialogElement | null>(null)
  useSheetDrag(dialog, true, onClose)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  const first = dateOf(month)
  const days = Array.from({ length: 42 }, (_, i) => addDays(month, i - first.getUTCDay()))
  const changeMonth = (n: number) =>
    setMonth(dateKey(new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + n, 1, 12))))
  const weekdays = days.slice(0, 7)
  const base = VENUE[draft.sport].base

  return (
    <dialog
      ref={dialog}
      className="calendar-sheet"
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      aria-labelledby="calendar-title"
    >
      <div className="sheet-handle" aria-hidden="true" />
      <button type="button" className="icon-button calendar-close" aria-label={t('calendar.close')} onClick={onClose}>
        <X size={16} />
      </button>
      <p className="eyebrow">
        {draft.sport === 'football' ? sportTitle('football') : t('sport.name.' + draft.sport)} ·{' '}
        {draft.sport === 'football' ? formatLabel(draft.format || '7-a-side') : courtLabel(draft.court)} ·{' '}
        {minutes(draft.duration)}
      </p>
      <div className="schedule-heading calendar-heading">
        <h2 id="calendar-title">{monthYear(month)}</h2>
        <div className="calendar-arrows">
          <button type="button" className="icon-button" aria-label={t('calendar.prev')} onClick={() => changeMonth(-1)}>
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="icon-button" aria-label={t('calendar.next')} onClick={() => changeMonth(1)}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      <div className="calendar-grid" aria-label={t('calendar.dates')}>
        {weekdays.map(day => (
          <span key={day}>{weekdayShort(day)}</span>
        ))}
        {days.map(day => {
          const unavailable = day < DATE_START || isClosed(day)
          return (
            <button
              type="button"
              key={day}
              disabled={unavailable}
              className={`${day.slice(0, 7) !== month.slice(0, 7) ? 'other-month' : ''} ${isClosed(day) ? 'closed-date' : ''}`}
              aria-label={unavailable ? t('calendar.unavailable', { date: dayMonth(day) }) : dayMonth(day)}
              aria-pressed={picked === day}
              onClick={() => setPicked(day)}
            >
              <strong>{Number(day.slice(8))}</strong>
              {isClosed(day) ? (
                <small>{t('slot.maint')}</small>
              ) : (
                !unavailable && day.slice(0, 7) === month.slice(0, 7) && <small>{base}</small>
              )}
            </button>
          )
        })}
      </div>
      <p className="calendar-legend">
        {t('calendar.legend')} <span>{t('calendar.rates')}</span>
      </p>
      <Button arrow onClick={() => onConfirm(picked)}>
        {t('calendar.confirm', { date: compactDate(picked) })}
      </Button>
    </dialog>
  )
}
