// Display labels for domain codes. The only place where bookings, courts and payment
// methods turn into translated text, so every screen names things the same way.
import { t } from '../i18n'
import { GATES, PADEL_COURTS, courtNumber, footballSpace } from '../domain/venue'
import type { Sport } from '../domain/venue'
import type { PaymentMethod, Session } from '../domain/types'

export const sportName = (sport: Sport | string) =>
  t('sport.name.' + (['padel', 'football', 'badminton'].includes(sport) ? sport : 'game'))
export const sportTitle = (sport: Sport | string) => t('sport.title.' + sport)
export const methodName = (id: PaymentMethod | string) =>
  t('method.' + (['apple', 'mada', 'visa', 'mastercard'].includes(id) ? id : 'demo-card'))
export const gateOf = (sport: Sport) => t('gate', { letter: GATES[sport] })
export const courtLabel = (index: number) => t('court.label', { n: courtNumber(index) })
export const padelCourtName = (index: number, short = false) =>
  t('court.' + PADEL_COURTS[index] + (short && index === 0 ? 'Short' : ''))
export const formatLabel = (format: string) => t('format.' + format)
export const slotLabel = (status: string) => t('slot.' + status)
export const periodLabel = (period: string) => t(period === 'All times' ? 'period.all' : 'period.' + period)
export const minutes = (count: number) => t('unit.min', { count })

type Place = Pick<Session, 'court' | 'format' | 'zone'>
// "Court 01 · Panoramic Glass", "North Pitch · 7-a-side", "Court 02".
export function spaceOf(session: Place, sport: Sport): string {
  if (sport === 'football') {
    const space = footballSpace(session.format, session.zone)
    return space === 'full' ? t('pitch.full') : t('pitch.' + space) + ' · ' + formatLabel(session.format || '7-a-side')
  }
  return courtLabel(session.court) + (sport === 'padel' ? ' · ' + padelCourtName(session.court) : '')
}
export const spaceShort = (session: Place, sport: Sport) => spaceOf(session, sport).split(' · ')[0]
// "Court 01 — Panoramic", used on tickets.
export const spaceLine = (session: Place, sport: Sport) =>
  sport === 'padel'
    ? courtLabel(session.court) + ' — ' + padelCourtName(session.court, true)
    : spaceOf(session, sport).replace(' · ', ' — ')
// "Padel — Court 01", "Football — North Pitch (7-a-side)".
export function gameTitle(sport: Sport, session: Place) {
  const [place, detail] = spaceOf(session, sport).split(' · ')
  return `${sportName(sport)} — ${place}${detail && sport !== 'padel' ? ` (${detail})` : ''}`
}
// "Padel · Court 01" for notifications and help.
export const placeName = (sport: Sport, session: Place) => sportName(sport) + ' · ' + spaceShort(session, sport)
