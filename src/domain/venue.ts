// District 1 venue catalogue and sample availability rules. Pure data and functions:
// no React, DOM or display strings. Codes such as 'Available' or '7-a-side' are stable
// identifiers; screens translate them with t('slot.Available') or formatKey().
import { mins } from './format'

export type Sport = 'padel' | 'football' | 'badminton'
export type SlotStatus = 'Available' | 'Held' | 'Booked' | 'Maintenance' | 'Unavailable'
export type Period = 'Morning' | 'Afternoon' | 'Evening'
export type FootballFormat = 'Full Pitch' | '7-a-side' | '5-a-side'
export type ZoneId = 'north' | 'southwest' | 'southeast'

export const SPORTS: Sport[] = ['football', 'padel', 'badminton']
export const DATE_START = '2026-12-19' // First bookable date in the sample calendar.
export const CLOSED_DATES = ['2026-12-25', '2027-01-02']
export const PERIODS: Period[] = ['Morning', 'Afternoon', 'Evening']
export const FORMATS: FootballFormat[] = ['Full Pitch', '7-a-side', '5-a-side']
export const SLOT_STARTS = ['08:00', '10:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00']
export const FOOTBALL_TIMES = ['18:00', '19:00', '20:00', '21:00']
export const GATES: Record<Sport, string> = { padel: 'B', football: 'A', badminton: 'C' }
export const PHOTOS: Record<Sport, string> = {
  padel: '/assets/padel.webp',
  football: '/assets/football.webp',
  badminton: '/assets/badminton.webp',
}

// Per-sport facts used by Home, Choose Your Sport, details and availability.
export const VENUE = {
  football: { from: 280, base: 483, courts: 0, metric: '' },
  padel: { from: 200, base: 200, courts: 2, metric: '20 m × 10 m' },
  badminton: { from: 110, base: 110, courts: 3, metric: '13.4 m × 6.1 m' },
} as const
export const PADEL_COURTS = ['panoramic', 'championship'] as const
export const BADMINTON_MAINTENANCE_COURT = 2

export const PITCH_ZONES: { id: ZoneId; format: FootballFormat }[] = [
  { id: 'north', format: '7-a-side' },
  { id: 'southwest', format: '5-a-side' },
  { id: 'southeast', format: '5-a-side' },
]

export const courtNumber = (index: number) => String(index + 1).padStart(2, '0')
export const isClosed = (date: string) => CLOSED_DATES.includes(date)
export const timeOfDay = (time: string): Period => PERIODS[mins(time) < 720 ? 0 : mins(time) < 1080 ? 1 : 2]

export interface Draft {
  sport: Sport
  court: number
  date: string
  duration: number
  time: string
  format: FootballFormat
  zone: ZoneId | ''
}
export const createDraft = (sport: Sport, court = 0): Draft => ({
  sport,
  court: sport === 'football' ? 0 : sport === 'badminton' && court === 2 ? 1 : court,
  date: DATE_START,
  duration: 60,
  time: '',
  format: FORMATS[court] ?? '7-a-side',
  zone: '',
})

export interface Slot {
  time: string
  status: SlotStatus
  rate: number
  member: boolean
}
export type MemberRule = boolean | ((date: string) => boolean)
const memberOn = (member: MemberRule | undefined, date: string) =>
  typeof member === 'function' ? member(date) : Boolean(member)

export function slots(
  { sport, date, court, duration }: Pick<Draft, 'sport' | 'date' | 'court' | 'duration'>,
  member?: MemberRule
): Slot[] {
  const base = VENUE[sport].base
  return SLOT_STARTS.map((time, i) => {
    const status: SlotStatus =
      date < DATE_START
        ? 'Unavailable'
        : isClosed(date) || (sport === 'badminton' && court === 2) || (sport === 'padel' && i === 1)
          ? 'Maintenance'
          : sport === 'padel' && i === 3 && court === 0
            ? 'Held'
            : (sport === 'padel' && i === 4 && court === 0) || (sport === 'badminton' && i === 3)
              ? 'Booked'
              : 'Available'
    const sampleRates =
      sport === 'padel' ? [175, 200, 195, 200, 200, 200, 200, 200] : [110, 110, 115, 115, 120, 126.5, 126.5, 126.5]
    const rate = Math.round((sampleRates[i] ?? base) * (duration / 60) * 100) / 100
    return { time, status, rate, member: memberOn(member, date) }
  })
}

export function overlapsFootballBlock(time: string, duration: number) {
  if (!time) return false
  const start = mins(time)
  return start < 21 * 60 && start + duration > 20 * 60
}

export type ZoneStatus = 'Available' | 'Overlap blocked' | 'Full pitch' | '5-a-side only' | 'Booked' | 'Maintenance'
export function footballZone(
  state: Pick<Draft, 'date' | 'time' | 'duration' | 'format'>,
  zone: { id: ZoneId }
): { selectable: boolean; status: ZoneStatus } {
  const busy = overlapsFootballBlock(state.time, state.duration)
  if (isClosed(state.date)) return { selectable: false, status: 'Maintenance' }
  if (state.format === 'Full Pitch')
    return {
      selectable: !busy && zone.id === 'north',
      status: busy ? 'Overlap blocked' : zone.id === 'north' ? 'Available' : 'Full pitch',
    }
  if (state.format === '7-a-side')
    return {
      selectable: zone.id === 'north' || (!busy && zone.id === 'southwest'),
      status:
        zone.id === 'southeast' ? '5-a-side only' : busy && zone.id === 'southwest' ? 'Overlap blocked' : 'Available',
    }
  return {
    selectable: !(busy && zone.id === 'southwest'),
    status: busy && zone.id === 'southwest' ? 'Booked' : 'Available',
  }
}

export const footballRate = (draft: Pick<Draft, 'format' | 'duration'>) =>
  Math.round(((draft.format === 'Full Pitch' ? 560 : draft.format === '5-a-side' ? 280 : 483) * draft.duration) / 60)

// Options for moving an existing session: the same sample rules used when booking.
export function sessionOptions(
  {
    sport,
    date,
    court,
    duration,
    format,
    zone,
  }: { sport: Sport; date: string; court: number; duration: number; format?: FootballFormat; zone?: ZoneId },
  member?: MemberRule
): Pick<Slot, 'time' | 'status' | 'rate'>[] {
  if (sport !== 'football') return slots({ sport, date, court, duration }, member)
  const pitch = PITCH_ZONES.find(item => item.id === (zone || 'north')) || PITCH_ZONES[0]
  return FOOTBALL_TIMES.map(time => {
    const result = footballZone({ date, time, duration, format: format || '7-a-side' }, pitch)
    return {
      time,
      status:
        date < DATE_START
          ? 'Unavailable'
          : result.selectable
            ? 'Available'
            : result.status === 'Maintenance'
              ? 'Maintenance'
              : 'Booked',
      rate: footballRate({ format: format || '7-a-side', duration }),
    }
  })
}

export function selectedRate(draft: Draft, member?: MemberRule): number | undefined {
  if (!draft.time) return undefined
  if (draft.sport === 'football')
    return PITCH_ZONES.some(zone => zone.id === draft.zone && footballZone(draft, zone).selectable)
      ? footballRate(draft)
      : undefined
  return slots(draft, member).find(slot => slot.time === draft.time && slot.status === 'Available')?.rate
}

// Football space for a stored session: zone and format, e.g. north + 7-a-side.
export function footballSpace(
  format: string | undefined,
  zone: string | undefined
): 'full' | 'north' | 'south' | 'southeast' {
  if (format === 'Full Pitch') return 'full'
  if (zone === 'southeast') return 'southeast'
  if (zone === 'southwest') return 'south'
  return 'north'
}

export interface CourtSwitchResult {
  draft: Draft
  notice: { time: string; court: number; nextTime: string } | null
}

// Preserve selected time when switching courts; if unavailable, surface the next open slot on that court.
export function switchCourtSlot(draft: Draft, nextCourt: number, member?: MemberRule): CourtSwitchResult {
  if (nextCourt === draft.court) return { draft, notice: null }
  if (!draft.time) return { draft: { ...draft, court: nextCourt }, notice: null }
  const targetSlots = slots({ ...draft, court: nextCourt }, member)
  const kept = targetSlots.find(slot => slot.time === draft.time && slot.status === 'Available')
  if (kept) return { draft: { ...draft, court: nextCourt, time: draft.time }, notice: null }
  const nextOpen =
    targetSlots.find(slot => slot.status === 'Available' && slot.time > draft.time) ??
    targetSlots.find(slot => slot.status === 'Available')
  return {
    draft: { ...draft, court: nextCourt, time: '' },
    notice: { time: draft.time, court: nextCourt, nextTime: nextOpen?.time || '' },
  }
}

export function listAvailableSlots(
  draft: Draft,
  date: string,
  courtFilter: 'all' | number,
  periodFilter: 'All times' | Period,
  member?: MemberRule
): (Slot & { court: number })[] {
  const courts = courtFilter === 'all' ? Array.from({ length: VENUE[draft.sport].courts }, (_, i) => i) : [courtFilter]
  return courts
    .flatMap(court =>
      slots({ ...draft, date, court }, member)
        .filter(
          item => item.status === 'Available' && (periodFilter === 'All times' || timeOfDay(item.time) === periodFilter)
        )
        .map(item => ({ ...item, court }))
    )
    .sort((a, b) => a.time.localeCompare(b.time) || a.court - b.court)
}
