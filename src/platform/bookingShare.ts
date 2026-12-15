// Calendar (.ics) and share text helpers shared by Checkout and My Games.
import { t } from '../i18n'
import type { Booking, PaymentMethod, Session, Sport } from '../domain'
import { hm, hours, mins, shortDate } from '../domain/format'
import { sportTitle } from '../ui/labels'
import { saveFile, shareText } from './index'

export const englishCourt = (session: Pick<Session, 'court'>) => 'Court ' + String(session.court + 1).padStart(2, '0')
const englishPitch: Record<string, string> = {
  north: 'North Pitch',
  southwest: 'South Pitch',
  southeast: 'South-east Zone',
}

export const englishSpace = (session: Pick<Session, 'court' | 'format' | 'zone'>, sport: Sport): string =>
  sport === 'football'
    ? session.format === 'Full Pitch'
      ? 'Full Pitch'
      : `${(session.zone && englishPitch[session.zone]) || 'North Pitch'} · ${session.format || '7-a-side'}`
    : englishCourt(session) +
      (sport === 'padel' ? ' · ' + (session.court === 0 ? 'Panoramic Glass' : 'Championship') : '')

export const englishDay = (date: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(
    new Date(date + 'T12:00:00Z')
  )

export const englishHours = (session: Pick<Session, 'time' | 'duration'>) =>
  session.time + '-' + hm(mins(session.time) + session.duration)

const englishTitle: Record<Sport, string> = {
  padel: 'Padel Pavilion',
  football: 'Football Arena',
  badminton: 'Badminton Courts',
}

export const englishSar = (value: number, decimal = false) =>
  'SAR ' + Number(value).toLocaleString('en-GB', { minimumFractionDigits: decimal ? 2 : 0, maximumFractionDigits: 2 })

export const englishMethod: Record<PaymentMethod, string> = {
  apple: 'Apple Pay',
  mada: 'mada',
  visa: 'Visa',
  mastercard: 'Mastercard',
  'demo-card': 'Demo payment card',
}

export function downloadCalendar(bookings: Pick<Booking, 'reference' | 'sport' | 'sessions'>[], name: string): void {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
  const dateTime = (item: Pick<Session, 'date'>, time: string) =>
    item.date.replace(/-/g, '') + 'T' + time.replace(':', '') + '00'
  const events = bookings.flatMap(booking =>
    booking.sessions.map(item =>
      [
        'BEGIN:VEVENT',
        `UID:${booking.reference}-${item.date}-${item.time.replace(':', '')}@district1.example`,
        `DTSTAMP:${stamp}`,
        `DTSTART;TZID=Asia/Riyadh:${dateTime(item, item.time)}`,
        `DTEND;TZID=Asia/Riyadh:${dateTime(item, hm(mins(item.time) + item.duration))}`,
        `SUMMARY:${englishTitle[booking.sport]} - ${englishSpace(item, booking.sport)}`,
        `DESCRIPTION:Booking ${booking.reference}`,
        'LOCATION:District 1 Jubail',
        'END:VEVENT',
      ].join('\r\n')
    )
  )
  saveFile(
    ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//District 1//Demo//EN', ...events, 'END:VCALENDAR', ''].join('\r\n'),
    name + '.ics',
    'text/calendar'
  )
}

export async function shareBooking(
  title: string,
  booking: Pick<Booking, 'reference' | 'sport' | 'sessions'>,
  sessions: Session[] = booking.sessions
): Promise<string> {
  const text = `${title} · ${t('app.name')} · ${booking.reference} · ${sportTitle(booking.sport)} · ${sessions.map(item => shortDate(item.date) + ' ' + hours(item)).join(', ')}`
  const result = await shareText(title, text)
  return result === 'copied' ? t('checkout.confirmed.copied') : result === 'unavailable' ? text : ''
}
